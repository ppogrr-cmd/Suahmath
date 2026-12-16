import { createHash } from "crypto";
// 보상(사탕 🍬 — 수아 아명 Candy) — 과목마다 오늘의 미션을 끝내면 1개, 같은 과목을 연속 10일마다 보너스(10일 +1, 20일 +2 …).
// 100개를 모으면 1만원으로 바꿔 달라고 신청할 수 있다.
//   GET                                    → { bal, ledger, req, runs }
//   POST {op:"earn", s, d, hist:[날짜…]}   → 같은 과목·같은 날은 한 번만 준다
//   POST {op:"redeem", item}               → 캔디샵 상품 교환 신청 (SHOP 참고)
//   POST {op:"paid", id} / {op:"cancel", id}
//   POST {op:"sheet", id, title}            → 🎵 악보 한 곡 열기 (사탕 SHEET_COST개, 한 번 열면 영구)
const KEY = "reward-suah";
const PRICE = 100;
const SHEET_COST = 5;   // 악보 한 곡 값 — 가격은 서버가 정한다(화면에서 보내는 값은 믿지 않음)
// 캔디샵 상품 — 여기만 고치면 상품이 바뀐다
const SHOP = [
  { id: "c50",  n: 50,  icon: "💵", name: "5천원",  won: 5000,  bonus: "말랑이 구매권 1장" },
  { id: "c100", n: 100, icon: "💰", name: "1만원",  won: 10000, bonus: "말랑이 구매권 2장" },
];
// 부모 비밀번호 — 번호 대신 암호화한 값만 둔다 (sha256("suahstudy-reward:" + 번호))
const PIN_HASH = "891077c6d68673c94b7fa9e60b4f3678a6cc3f9ed8c8859e108d12632a531739";
const pinOk = (p) => createHash("sha256").update("suahstudy-reward:" + String(p || "")).digest("hex") === PIN_HASH;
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
  return { days: {}, ledger: [], req: [], ...(o || {}) };
}
const save = (o) => kv(["SET", KEY, JSON.stringify(o)]);
const isDay = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d || "");
function prevDay(d) {
  const t = new Date(d + "T12:00:00Z"); t.setUTCDate(t.getUTCDate() - 1);
  return t.toISOString().slice(0, 10);
}
/* d로 끝나는 연속 일수 */
function runTo(set, d) { let n = 0; while (set.has(d)) { n++; d = prevDay(d); } return n; }
function view(o) {
  const earned = o.ledger.reduce((a, x) => a + (x.n || 0), 0);
  const spent = o.req.reduce((a, x) => a + (x.n || 0), 0) + (o.sheets || []).reduce((a, x) => a + (x.n || 0), 0);
  const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);   // 한국 날짜
  const runs = {};
  for (const s of Object.keys(SUBJ)) {
    const set = new Set(o.days[s] || []);
    runs[s] = runTo(set, set.has(today) ? today : prevDay(today));
  }
  // mk: 과목별 오늘의 미션을 끝낸 기록 "과목:날짜" (말랑 공방 선물 상자에 쓴다)
  const mk = o.ledger.filter((x) => x.k === "m" && SUBJ[x.s]).map((x) => x.s + ":" + x.d);
  return { bal: earned - spent, earned, price: PRICE, shop: SHOP, ledger: o.ledger.slice(-200).reverse(), req: [...o.req].reverse(), runs, mk, gifts: o.gifts || [], sheets: (o.sheets || []).map((x) => x.id), sheetLog: [...(o.sheets || [])].reverse(), sheetCost: SHEET_COST };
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
        o.ledger.push({ d, s, k: "m", n: 1, at: Date.now() });
        const run = runTo(set, d);
        if (run >= 10 && run % 10 === 0) o.ledger.push({ d, s, k: "b", n: run / 10, run, at: Date.now() });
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
        if (!o.ledger.some((x) => x.k === "g" && x.d === d)) {
          o.ledger.push({ d, s: "gift", k: "g", n: 1, key, at: Date.now() });
          gave = true;
        }
        await save(o);
      }
      return res.status(200).json({ ...view(o), gave });
    }
    // 엄마·아빠 확인 화면(어휘 등)에 들어갈 때 쓰는 PIN 확인 — 아무것도 바꾸지 않는다
    if (b.op === "pin") return res.status(pinOk(b.pin) ? 200 : 403).json({ ok: pinOk(b.pin) });
    if (b.op === "sheet") {
      const id = String(b.id || "").slice(0, 60);
      if (!/^[a-z0-9-]+$/.test(id)) return res.status(400).json({ error: "bad-id" });
      o.sheets = o.sheets || [];
      if (o.sheets.some((x) => x.id === id)) return res.status(200).json({ ...view(o), already: true });   // 이미 연 곡은 다시 받지 않는다
      const v = view(o);
      if (v.bal < SHEET_COST) return res.status(400).json({ error: "not-enough", ...v });
      o.sheets.push({ id, title: String(b.title || "").slice(0, 60), n: SHEET_COST, at: Date.now() });
      await save(o);
      return res.status(200).json(view(o));
    }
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
