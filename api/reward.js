import { createHash } from "crypto";
// 보상(사탕 🍬 — 수아 아명 Candy) — 과목마다 오늘의 미션을 끝내면 1개, 같은 과목을 연속 10일마다 보너스(10일 +1, 20일 +2 …).
// 100개를 모으면 1만원으로 바꿔 달라고 신청할 수 있다.
//   GET                                    → { bal, ledger, req, runs }
//   POST {op:"earn", s, d, hist:[날짜…]}   → 같은 과목·같은 날은 한 번만 준다
//   POST {op:"redeem", item}               → 캔디샵 상품 교환 신청 (SHOP 참고)
//   POST {op:"paid", id} / {op:"cancel", id}
//   POST {op:"adj", pin, n, memo}          → 엄마·아빠가 사탕을 빼거나 더한다 (k:"a", 학부모 비밀번호 또는 보상 비밀번호)
const KEY = "reward-suah";
const PRICE = 100;
// 캔디샵 상품 — 여기만 고치면 상품이 바뀐다
const SHOP = [
  { id: "c50",  n: 50,  icon: "💵", name: "5천원",  won: 5000,  bonus: "말랑이 구매권 1장" },
  { id: "c100", n: 100, icon: "💰", name: "1만원",  won: 10000, bonus: "말랑이 구매권 2장" },
];
// 부모 비밀번호 — 번호 대신 암호화한 값만 둔다 (sha256("suahstudy-reward:" + 번호))
const PIN_HASH = "891077c6d68673c94b7fa9e60b4f3678a6cc3f9ed8c8859e108d12632a531739";
const pinOk = (p) => createHash("sha256").update("suahstudy-reward:" + String(p || "")).digest("hex") === PIN_HASH;
// 학부모 탭 비밀번호 (api/parent.js 와 같은 값)
const PARENT_HASH = "8c1703ad1da1435bcd4f00a12d815f4f0b265e9aac46d49e4b992e005f13bcad";
const parentOk = (p) => pinOk(p) || createHash("sha256").update("suahstudy-parent:" + String(p || "")).digest("hex") === PARENT_HASH;
// 엄마·아빠가 채팅으로 요청한 조정 — 서버가 처음 읽을 때 한 번만 장부에 넣는다 (id로 중복 방지)
const ADJ_SEED = [
  { id: "adj-20261222", d: "2026-12-22", n: -50, memo: "공부를 너무 건성으로 해서 엄마·아빠가 뺐어요" },
];
const SUBJ = { math: "수학", eng: "영어", zh: "중국어", hj: "한자", eo: "어휘", tg: "탐구" };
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
async function read() {
  const j = await kv(["GET", KEY]);
  let o = null;
  try { o = j && j.result ? JSON.parse(j.result) : null; } catch {}
  o = { days: {}, ledger: [], req: [], ...(o || {}) };
  let added = false;
  for (const a of ADJ_SEED) if (!o.ledger.some((x) => x.id === a.id)) { o.ledger.push({ ...a, s: "adj", k: "a", at: Date.now() }); added = true; }
  if (added) await save(o);
  return o;
}
const save = (o) => kv(["SET", KEY, JSON.stringify(o)]);
const isDay = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d || "");
/* 2026-12-23부터: 평일 미션은 사탕 없이(연속 기록만), 주말 복습 퀴즈는 처음 푼 정답률 80% 이상 2개, 그 밖에 통과하면 1개.
   연속 보너스·말랑 선물 사탕도 평일에는 주지 않는다. */
const WK_FROM = "2026-12-23";
const PLAN_FROM = "2026-12-25";   // 이날부터 복습 퀴즈(사탕)는 일요일 하루만
const isWeekend = (d) => { const w = new Date(d + "T12:00:00Z").getUTCDay(); return w === 0 || (w === 6 && d < PLAN_FROM); };
const weekRule = (d) => d >= WK_FROM;
/* 종이·밖에서 하는 공부 — 수아가 스스로 체크하면 그날 하나에 사탕 1개 (평일·주말 모두). 독해는 한 주(월~일)에 2번까지 */
const OFF = { mathbook: "수학 문제집 4장", piano: "피아노 10분 연습", elihigh: "엘리하이 오늘 수업", book: "책 읽기 30분", read: "독해 문제집", ilearn: "아이러닝 2개", academy: "영어학원 복습" };
/* 쉬는 날 [시작, 끝, 이름] — 학부모 탭에서 넣고 뺀다. 그날은 패드·종이 할 일이 모두 없다 */
const REST0 = [["2026-12-31", "2027-01-04", "나고야 여행"]];
const EXTRA_MAX = 2;   // 스스로 더 공부 사탕: 하루에 몇 개까지
const OFF_WEEK = { read: 2 };
const kday = (t) => new Date(t + 9 * 3600e3).toISOString().slice(0, 10);
const monday = (d) => { const t = new Date(d + "T12:00:00Z"), w = (t.getUTCDay() + 6) % 7; return new Date(t.getTime() - w * 864e5).toISOString().slice(0, 10); };
function prevDay(d) {
  const t = new Date(d + "T12:00:00Z"); t.setUTCDate(t.getUTCDate() - 1);
  return t.toISOString().slice(0, 10);
}
/* d로 끝나는 연속 일수 */
function runTo(set, d) { let n = 0; while (set.has(d)) { n++; d = prevDay(d); } return n; }
function view(o) {
  const earned = o.ledger.reduce((a, x) => a + (x.n || 0), 0);
  const spent = o.req.reduce((a, x) => a + (x.n || 0), 0);
  const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);   // 한국 날짜
  const runs = {};
  for (const s of Object.keys(SUBJ)) {
    const set = new Set(o.days[s] || []);
    runs[s] = runTo(set, set.has(today) ? today : prevDay(today));
  }
  // mk: 과목별 오늘의 미션을 끝낸 기록 "과목:날짜" (말랑 공방 선물 상자에 쓴다)
  const mk = o.ledger.filter((x) => x.k === "m" && SUBJ[x.s]).map((x) => x.s + ":" + x.d);
  return { bal: earned - spent, earned, price: PRICE, shop: SHOP, ledger: o.ledger.slice(-200).reverse(), req: [...o.req].reverse(), runs, mk, gifts: o.gifts || [], rest: o.rest || REST0 };
}

export default async function handler(req, res) {
  if (!BASE() || !TOKEN()) return res.status(503).json({ error: "storage-not-connected" });
  res.setHeader("Cache-Control", "no-store");
  try {
    const o = await read();
    if (req.method === "GET") return res.status(200).json(view(o));
    if (req.method !== "POST") return res.status(405).json({ error: "method-not-allowed" });
    const b = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};

    if (b.op === "earn") {
      const s = b.s, d = b.d;
      if (!SUBJ[s] || !isDay(d)) return res.status(400).json({ error: "bad-request" });
      const set = new Set(o.days[s] || []);
      // 예전에 미션을 한 날(보상은 없이 연속 계산에만 쓴다)
      for (const h of (b.hist || []).slice(-400)) if (isDay(h) && h < d) set.add(h);
      const got = o.ledger.some((x) => x.s === s && x.d === d && x.k === "m");
      set.add(d);
      o.days[s] = [...set].sort().slice(-400);
      if (!got) {
        if (weekRule(d)) {
          const pct = Math.max(0, Math.min(100, Math.round(+b.pct || 0)));
          const n = isWeekend(d) ? (pct >= 80 ? 2 : 1) : 0;
          o.ledger.push({ d, s, k: "m", n, pct: isWeekend(d) ? pct : undefined, wk: isWeekend(d) ? 1 : 0, at: Date.now() });
        } else {
          o.ledger.push({ d, s, k: "m", n: 1, at: Date.now() });
          const run = runTo(set, d);
          if (run >= 10 && run % 10 === 0) o.ledger.push({ d, s, k: "b", n: run / 10, run, at: Date.now() });
        }
      }
      await save(o);
      return res.status(200).json(view(o));
    }
    if (b.op === "gift") {
      // 말랑 공방 선물 상자에서 한정 아이템을 다 모았을 때: 상자 하나당 사탕 1개 (같은 상자는 한 번만)
      const key = String(b.key || "");
      const ok = o.ledger.some((x) => x.k === "m" && x.s + ":" + x.d === key);
      o.gifts = o.gifts || [];
      if (!ok) return res.status(400).json({ error: "bad-key", ...view(o) });
      // 사탕은 하루에 한 번만 (2026-12-13부터). 나머지 상자는 사탕 없이 열린다.
      let gave = false;
      if (!o.gifts.includes(key)) {
        o.gifts.push(key);
        const d = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
        if ((!weekRule(d) || isWeekend(d)) && !o.ledger.some((x) => x.k === "g" && x.d === d)) {
          o.ledger.push({ d, s: "gift", k: "g", n: 1, key, at: Date.now() });
          gave = true;
        }
        await save(o);
      }
      return res.status(200).json({ ...view(o), gave });
    }
    // 엄마·아빠 확인 화면(어휘 등)에 들어갈 때 쓰는 PIN 확인 — 아무것도 바꾸지 않는다
    if (b.op === "off") {
      const id = String(b.id || ""), d = isDay(b.d) ? b.d : kday(Date.now());
      if (!OFF[id]) return res.status(400).json({ error: "bad-id", ...view(o) });
      if (d !== kday(Date.now()) && !(parentOk(b.pin) && d < kday(Date.now()))) return res.status(409).json({ error: "past-day", ...view(o) });   // 체크는 그날만 (지난 날은 학부모 탭에서만)
      if (o.ledger.some((x) => x.k === "o" && x.oid === id && x.d === d)) return res.status(200).json(view(o));
      if (OFF_WEEK[id]) { const m = monday(d), cnt = o.ledger.filter((x) => x.k === "o" && x.oid === id && monday(x.d) === m).length;
        if (cnt >= OFF_WEEK[id]) return res.status(409).json({ error: "week-max", ...view(o) }); }
      o.ledger.push({ d, s: "off", k: "o", oid: id, name: OFF[id], n: 1, at: Date.now() });
      await save(o);
      return res.status(200).json(view(o));
    }
    if (b.op === "offun") {   // 종이 공부 체크 취소 (잘못 눌렀을 때) — 그 체크로 받은 사탕 1개도 같이 빠진다
      const id = String(b.id || ""), d = isDay(b.d) ? b.d : kday(Date.now());
      if (d !== kday(Date.now()) && !parentOk(b.pin)) return res.status(409).json({ error: "past-day", ...view(o) });   // 지난 날은 학부모 탭에서만 바꾼다
      const i = o.ledger.findIndex((x) => x.k === "o" && x.oid === id && x.d === d);
      if (i >= 0) { o.ledger.splice(i, 1); await save(o); }
      return res.status(200).json(view(o));
    }
    /* 스스로 더 공부하기: 그날 계획한 패드 과목(need)을 다 끝낸 뒤 더 한 공부에 사탕 1개. 같은 과목은 하루 한 번, 하루에 모두 2개까지 */
    if (b.op === "extra") {
      const s = String(b.s || ""), d = kday(Date.now()), need = Array.isArray(b.need) ? b.need.filter((x) => SUBJ[x]) : [];
      if (!SUBJ[s] || (b.d && b.d !== d)) return res.status(400).json({ error: "bad-request", ...view(o) });
      const X = o.ledger.filter((x) => x.k === "x" && x.d === d);
      if (X.some((x) => x.s === s)) return res.status(200).json({ ...view(o), gave: false });
      if (X.length >= EXTRA_MAX) return res.status(409).json({ error: "day-max", ...view(o) });
      if (!need.every((k) => o.ledger.some((x) => x.k === "m" && x.s === k && x.d === d))) return res.status(409).json({ error: "mission-first", ...view(o) });
      o.ledger.push({ d, s, k: "x", n: 1, at: Date.now() });
      await save(o);
      return res.status(200).json({ ...view(o), gave: true });
    }
    if (b.op === "rest") {   // {pin, a, b, name} 넣기 · {pin, del:1, a, b} 빼기
      if (!parentOk(b.pin)) return res.status(403).json({ error: "bad-pin", ...view(o) });
      const a = String(b.a || ""), e = String(b.b || b.a || "");
      if (!isDay(a) || !isDay(e) || e < a || (new Date(e) - new Date(a)) / 864e5 > 60) return res.status(400).json({ error: "bad-date", ...view(o) });
      const L = (o.rest || REST0).filter((x) => !(x[0] === a && x[1] === e));
      if (!b.del) L.push([a, e, String(b.name || "").trim().slice(0, 20) || "쉬는 날"]);
      o.rest = L.sort((x, y) => (x[0] < y[0] ? -1 : 1)).slice(-60);
      await save(o);
      return res.status(200).json(view(o));
    }
    if (b.op === "adj") {
      if (!parentOk(b.pin)) return res.status(403).json({ error: "bad-pin", ...view(o) });
      const n = Math.trunc(+b.n || 0);
      if (!n || Math.abs(n) > 500) return res.status(400).json({ error: "bad-n", ...view(o) });
      const d = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
      o.ledger.push({ id: "adj-" + Date.now().toString(36), d, s: "adj", k: "a", n, memo: String(b.memo || "").slice(0, 60), at: Date.now() });
      await save(o);
      return res.status(200).json(view(o));
    }
    if (b.op === "pin") return res.status(pinOk(b.pin) ? 200 : 403).json({ ok: pinOk(b.pin) });
    if (b.op === "redeem") {
      const v = view(o);
      const item = SHOP.find((x) => x.id === b.item) || SHOP[SHOP.length - 1];
      if (v.bal < item.n) return res.status(400).json({ error: "not-enough", ...v });
      o.req.push({ id: "r" + Date.now(), at: Date.now(), n: item.n, item: item.id, name: item.name, won: item.won, bonus: item.bonus, st: "신청" });
      await save(o);
      return res.status(200).json(view(o));
    }
    if (b.op === "paid" || b.op === "cancel") {
      if (!pinOk(b.pin)) return res.status(403).json({ error: "bad-pin", ...view(o) });
      const r = o.req.find((x) => x.id === b.id);
      if (!r) return res.status(404).json({ error: "not-found" });
      if (b.op === "paid") { r.st = "지급 완료"; r.paidAt = Date.now(); }
      else if (r.st === "신청") o.req = o.req.filter((x) => x.id !== b.id);
      await save(o);
      return res.status(200).json(view(o));
    }
    return res.status(400).json({ error: "bad-op" });
  } catch (e) {
    return res.status(500).json({ error: String(e) });
  }
}
