import { createHash } from "crypto";
// 학부모 — 수아가 날마다 무엇을, 얼마나, 어떻게 공부했는지 모아 보여 준다 (suahstudy/parent).
//   POST {op:"log", d, s, sec, q, ok, fast, fail}  → 과목 화면이 보내는 하루 기록(공부 시간·푼 문제·빨리 찍은 답·70% 미달)을 더한다
//   GET  (헤더 x-pin)                             → 부모 비밀번호가 맞으면 날짜별 요약 { days:{ "YYYY-MM-DD": {...} } }
// 날짜별 요약은 과목 저장소(수학·영어·중국어·한자·어휘·탐구)와 보상 장부(미션 완료 시각)에서 바로 계산한다.
const KEY = "plog-suah";
// 부모 비밀번호 — 번호 대신 암호화한 값만 둔다 (sha256("suahstudy-parent:" + 번호))
const PIN_HASH = "8c1703ad1da1435bcd4f00a12d815f4f0b265e9aac46d49e4b992e005f13bcad";
const pinOk = (p) => createHash("sha256").update("suahstudy-parent:" + String(p || "")).digest("hex") === PIN_HASH;
const SUBJ = ["math", "eng", "zh", "hj", "eo", "tg", "ml"];
const KEYS = ["candymath:suah", "vocab-suah", "chinese-suah", "hanja-suah", "eohwi-suah", "tamgu-suah", "reward-suah", KEY];
const BASE = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function kv(cmd) {
  const r = await fetch(BASE(), {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN()}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmd),
  });
  return r.json();
}
const parse = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
const isDay = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d || "");
const kday = (t) => new Date((+t || 0) + 9 * 3600e3).toISOString().slice(0, 10);   // 한국 날짜
const n = (v, max) => Math.max(0, Math.min(max, Math.round(+v || 0)));

async function readLog() {
  const j = await kv(["GET", KEY]);
  const o = parse(j && j.result) || {};
  return { days: o.days || {} };
}

/* 수학: 1분 개념 교실 결과와 요즘 자주 틀리는 개념 */
function mathHelp(v) {
  const g = (parse(v) || {})._g || {};
  const lsn = Object.entries(g.lsn || {}).map(([k, x]) => ({ k, d: x.d, st: x.st, f: x.f || 0, n: x.n || "" }));
  const hard = Object.entries(g.ch || {}).filter(([k, x]) => (x.a || []).filter((y) => !y).length >= 2 && !(g.lsn || {})[k]).sort((a, b) => (b[1].t || 0) - (a[1].t || 0)).slice(0, 5).map(([k, x]) => ({ k, n: x.n || k }));
  // 종이 시험지: 채점 전 개수와 최근 채점 결과
  const pp = (Array.isArray(g.pp) ? g.pp : []).slice(0, 15).map((x) => ({ id: x.id, n: x.n, d: x.d, q: (x.q || []).length, g: x.g ? { d: x.g.d, r: x.g.r || 0, w: (x.g.w || []).length, c: x.g.c || 0, wn: (x.g.wn || []).slice(0, 6) } : null }));
  return { lsn, hard, pp };
}

function summarize(vals) {
  const [math, voca, zh, hj, eo, tg, rw, pl] = vals.map(parse);
  const out = {};
  const D = (d) => out[d] || (out[d] = {});
  const add = (d, s, f, v) => { if (!isDay(d)) return; const x = D(d); (x[s] || (x[s] = {}))[f] = v; };

  // 수학: 하루 기록 log[d] = {s 푼 문제, r 한 번에 맞힘, c 정복}
  const L = (math && math._g && math._g.log) || {};
  for (const [d, v] of Object.entries(L)) if (v && v.s) add(d, "math", "log", { s: v.s || 0, r: v.r || 0, c: v.c || 0 });

  // 영어: 복습 일정이 바뀐 날 = 그날 퀴즈로 다시 본 단어, 오늘의 미션(dy)
  if (voca) {
    const cnt = {};
    for (const v of Object.values(voca.sr || {})) if (v && v.t) { const d = kday(v.t); cnt[d] = (cnt[d] || 0) + 1; }
    for (const [d, c] of Object.entries(cnt)) add(d, "eng", "rv", c);
    const dy = voca.dy;
    if (dy && dy.d) add(dy.d, "eng", "dy", { nw: dy.nw || 0, qz: dy.qz || 0, sp: dy.sp || 0, rv: dy.rv || 0, qn: dy.qn || 0, qok: dy.qok || 0, stamp: !!dy.stamp });
  }
  // 중국어: 문장별 별점(수아 s·d, 엄마 m·md)
  if (zh) {
    const by = {};
    for (const [id, v] of Object.entries(zh.st || {})) {
      if (!v) continue;
      if (v.d) { const x = by[v.d] || (by[v.d] = { n: 0, sum: 0, low: 0, mom: [] }); x.n++; if (v.s) { x.rated = (x.rated || 0) + 1; x.sum += v.s; if (v.s < 2) x.low++; } }
      if (v.md && v.m) { const x = by[v.md] || (by[v.md] = { n: 0, sum: 0, low: 0, mom: [] }); x.mom.push(v.m); }
    }
    for (const [d, x] of Object.entries(by)) add(d, "zh", "st", x);
  }
  // 한자: 공부한 글자(마지막으로 본 날), 모의시험
  if (hj) {
    const by = {};
    for (const [c, v] of Object.entries(hj.kn || {})) if (v && v.t) (by[kday(v.t)] || (by[kday(v.t)] = [])).push(c);
    for (const [d, cs] of Object.entries(by)) add(d, "hj", "cs", cs.slice(0, 40));
    const ex = {};
    for (const e of hj.ex || []) if (e && e.d) (ex[e.d] || (ex[e.d] = [])).push({ n: e.n, of: e.of, lv: e.lv, at: e.at });
    for (const [d, a] of Object.entries(ex)) add(d, "hj", "ex", a);
  }
  // 어휘: 끝낸 Day(점수), 수아가 쓴 문장, 엄마·아빠 확인
  if (eo) {
    const by = {};
    for (const [k, v] of Object.entries(eo.dn || {})) if (v) { const d = v.d || kday(v.t); (by[d] || (by[d] = [])).push({ k, ok: v.ok, tot: v.tot, t: v.t }); }
    for (const [d, a] of Object.entries(by)) add(d, "eo", "dn", a);
    const wr = {};
    for (const [k, v] of Object.entries(eo.wr || {})) if (v && v.t && v.txt) {
      const pc = (eo.pc || {})[k];
      (wr[kday(v.t)] || (wr[kday(v.t)] = [])).push({ w: v.w || "", q: v.q || "", txt: String(v.txt).slice(0, 300), fx: v.fx ? 1 : 0, pc: pc ? pc.v : "" });
    }
    for (const [d, a] of Object.entries(wr)) add(d, "eo", "wr", a.slice(0, 20));
  }
  // 탐구: 읽고 퀴즈까지 푼 카드(가장 최근에 푼 날만 남아 있다)
  if (tg) {
    const by = {};
    for (const [id, v] of Object.entries(tg.dn || {})) if (v && v.t) (by[kday(v.t)] || (by[kday(v.t)] = [])).push({ id, ok: v.ok || 0 });
    for (const [d, a] of Object.entries(by)) add(d, "tg", "cards", a);
  }
  // 미션 완료(보상 장부): 과목별 끝낸 시각
  for (const x of (rw && rw.ledger) || []) if (x && x.k === "m" && SUBJ.includes(x.s)) add(x.d, x.s, "done", x.at || 1);
  // 종이·밖에서 한 공부(수아 스스로 체크)
  for (const x of (rw && rw.ledger) || []) if (x && x.k === "o" && isDay(x.d)) { const o = D(x.d); (o.off || (o.off = [])).push({ id: x.oid, name: x.name || x.oid, at: x.at || 0 }); }
  // 과목 화면이 직접 보낸 기록: 공부 시간·푼 문제·맞힌 문제·빨리 찍은 답·70% 미달
  for (const [d, S] of Object.entries((pl && pl.days) || {})) for (const [s, v] of Object.entries(S || {})) add(d, s, "t", v);

  // 최근 90일만
  const keep = Object.keys(out).sort().slice(-90), days = {};
  for (const d of keep) days[d] = out[d];
  return days;
}

export default async function handler(req, res) {
  if (!BASE() || !TOKEN()) return res.status(503).json({ error: "storage-not-connected" });
  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.method === "GET") {
      if (!pinOk(req.headers["x-pin"])) return res.status(401).json({ error: "pin" });
      const j = await kv(["MGET", ...KEYS]);
      const vals = (j && j.result) || [];
      return res.status(200).json({ today: kday(Date.now()), days: summarize(vals), math: mathHelp(vals[0]) });
    }
    if (req.method !== "POST") return res.status(405).json({ error: "method-not-allowed" });
    const b = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    if (b.op === "pin") return res.status(pinOk(b.pin) ? 200 : 401).json({ ok: pinOk(b.pin) });
    if (b.op === "log") {
      const rows = Array.isArray(b.rows) ? b.rows.slice(0, 40) : [b];
      const o = await readLog();
      const now = Date.now();
      for (const r of rows) {
        const d = r.d, s = r.s;
        if (!isDay(d) || !SUBJ.includes(s)) continue;
        if (d > kday(now + 86400e3)) continue;
        const day = o.days[d] || (o.days[d] = {});
        const x = day[s] || (day[s] = { sec: 0, q: 0, ok: 0, fast: 0, fail: 0 });
        x.sec += n(r.sec, 3600); x.q += n(r.q, 200); x.ok += n(r.ok, 200); x.fast += n(r.fast, 200); x.fail += n(r.fail, 10);
        const f = +r.f || 0, l = +r.l || 0;
        if (f && (!x.f || f < x.f)) x.f = f;
        if (l && (!x.l || l > x.l)) x.l = l;
      }
      const keep = Object.keys(o.days).sort().slice(-400), days = {};
      for (const d of keep) days[d] = o.days[d];
      await kv(["SET", KEY, JSON.stringify({ days })]);
      return res.status(200).json({ ok: true });
    }
    return res.status(400).json({ error: "bad-request" });
  } catch (e) {
    return res.status(500).json({ error: String(e) });
  }
}
