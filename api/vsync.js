// Candy's Voca — 기기끼리 기록을 맞추기 위한 저장소 (suahstudy/voca).
// Vercel에 KV(Upstash Redis)를 연결하면 KV_REST_API_URL / KV_REST_API_TOKEN 이 자동으로 들어온다.
// 연결 전에는 503을 돌려주고, 앱은 기존처럼 기기 안에만 저장한다.

const KEY = "vocab-suah";

const BASE = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
// 예전 단어장 사이트(suahvocab)의 서버 기록 — 이 저장소가 비어 있으면 처음 한 번 가져온다.
const OLD = "https://suahvocab.vercel.app/api/sync";

async function kv(path, opts = {}) {
  const base = BASE();
  const token = TOKEN();
  const r = await fetch(`${base}/${path}`, {
    ...opts,
    headers: { Authorization: `Bearer ${token}`, ...(opts.headers || {}) },
  });
  return r.json();
}

const EMPTY = { l: [], c: [], r: {}, st: {}, sp: {}, sr: {}, sk: { n: 0, best: 0, last: "", days: [] } };

async function read() {
  const j = await kv(`get/${KEY}`);
  if (!j || !j.result) {
    try {
      const r = await fetch(OLD, { cache: "no-store" });
      if (r.ok) {
        const old = await r.json();
        if (old && Array.isArray(old.l)) {
          await kv(`set/${KEY}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(old) });
          return { ...EMPTY, ...old };
        }
      }
    } catch {}
    return { ...EMPTY };
  }
  try {
    return { ...EMPTY, ...JSON.parse(j.result) };
  } catch {
    return { ...EMPTY };
  }
}

// 단계·점수는 큰 값, 복습 일정은 더 앞선 단계를 남긴다.
function mergeMax(a = {}, b = {}, del) {
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) {
    if ((out[k] || 0) < v) out[k] = v;
  }
  if (del) for (const k of del) delete out[k];
  return out;
}
// 복습 일정은 '가장 최근에 푼 쪽'을 남긴다. t가 없으면 기기가 자동으로 깐 것이라 0으로 본다.
function mergeSrs(a = {}, b = {}, del) {
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) {
    if (!v || typeof v.n !== "number") continue;
    if (!out[k] || (out[k].t || 0) < (v.t || 0)) out[k] = v;
  }
  if (del) for (const k of del) delete out[k];
  return out;
}
/* 오늘의 미션 진행: 더 최근 날짜 → 같은 날이면 칸마다 큰 값 (수학과 같은 규칙) */
function mergeDaily(a, b) {
  if (!a || !a.d) return b || null;
  if (!b || !b.d) return a;
  if (a.d !== b.d) return b.d > a.d ? b : a;
  // rs: '다시 처음부터' 누른 시각 — 같은 날이면 나중에 다시 시작한 쪽을 통째로 남긴다(도장 찍힌 쪽은 예외)
  if ((a.rs || 0) !== (b.rs || 0) && !a.stamp && !b.stamp) return (b.rs || 0) > (a.rs || 0) ? b : a;
  const u = (x, y) => [...new Set([...(x || []), ...(y || [])])];
  return { d: a.d, nw: Math.max(a.nw || 0, b.nw || 0), qz: Math.max(a.qz || 0, b.qz || 0), sp: Math.max(a.sp || 0, b.sp || 0),
           stamp: !!(a.stamp || b.stamp), ids: u(a.ids, b.ids), sids: u(a.sids, b.sids),
           // 오늘의 복습: 푼 개수(rv)·목표(rg)는 큰 값, 푼 단어(rids)는 합친다
           rv: Math.max(a.rv || 0, b.rv || 0), rg: Math.max(a.rg || 0, b.rg || 0), rids: u(a.rids, b.rids),
           // 미션 퀴즈 통과 기준(70%): 푼 수·맞힌 수는 큰 값, 못 맞힌 단어는 더 많이 맞힌 쪽 것
           qn: Math.max(a.qn || 0, b.qn || 0), qok: Math.max(a.qok || 0, b.qok || 0), qbad: ((a.qok || 0) >= (b.qok || 0) ? a.qbad : b.qbad) || [], rs: Math.max(a.rs || 0, b.rs || 0), ...((a.pct ?? b.pct) != null ? { pct: a.pct ?? b.pct } : {}) };
}
function mergeStreak(a = {}, b = {}) {
  const days = [...new Set([...(a.days || []), ...(b.days || [])])].sort().slice(-120);
  const later = (b.last || "") > (a.last || "") ? b : a;
  return {
    n: later.n || 0,
    last: later.last || "",
    best: Math.max(a.best || 0, b.best || 0),
    days,
  };
}

export default async function handler(req, res) {
  if (!BASE() || !TOKEN()) {
    return res.status(503).json({ error: "storage-not-connected" });
  }

  try {
    if (req.method === "GET") {
      return res.status(200).json(await read());
    }

    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
      const cur = await read();
      const del = new Set(body.del || []);

      // 초기화(mode:"replace")일 때만 연습 기록을 보낸 쪽 상태로 갈아 끼운다.
      // 외운 단어(l)는 어느 경우에도 합집합을 유지한다.
      const replace = body.mode === "replace";

      const merged = {
        // 합집합으로 모으되, 그 기기에서 방금 푼 표시(del)는 빼 준다
        l: [...new Set([...(cur.l || []), ...(body.l || [])])].filter((x) => !del.has(x)),
        c: [...new Set([...(cur.c || []), ...(body.c || [])])],
        r: { ...(cur.r || {}), ...(body.r || {}) },
        st: replace ? body.st || {} : mergeMax(cur.st, body.st, del),
        sp: replace ? body.sp || {} : mergeMax(cur.sp, body.sp),
        sr: replace ? body.sr || {} : mergeSrs(cur.sr, body.sr, del),
        sk: replace
          ? body.sk || { n: 0, best: 0, last: "", days: [] }
          : mergeStreak(cur.sk, body.sk),
        dy: replace ? body.dy || null : mergeDaily(cur.dy, body.dy),
      };

      await kv(`set/${KEY}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(merged),
      });
      return res.status(200).json(merged);
    }

    return res.status(405).json({ error: "method-not-allowed" });
  } catch (e) {
    return res.status(500).json({ error: String(e) });
  }
}
