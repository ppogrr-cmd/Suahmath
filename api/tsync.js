// 탐구 — 기기끼리 기록을 맞추는 저장소 (suahstudy/tamgu).
// dn: 읽고 퀴즈까지 푼 카드 {카드id:{t,ok}}, sk: 미션 한 날 {days:[]}, ms: 오늘의 미션 {d, ids, done, t}
const KEY = "tamgu-suah";
const BASE = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
async function kv(path, opts = {}) {
  const r = await fetch(`${BASE()}/${path}`, { ...opts, headers: { Authorization: `Bearer ${TOKEN()}`, ...(opts.headers || {}) } });
  return r.json();
}
const EMPTY = { dn: {}, sk: { days: [] }, ms: null };
async function read() {
  const j = await kv(`get/${KEY}`);
  if (!j || !j.result) return { ...EMPTY };
  try { return { ...EMPTY, ...JSON.parse(j.result) }; } catch { return { ...EMPTY }; }
}
function byT(a = {}, b = {}) {
  const o = { ...a };
  for (const [k, v] of Object.entries(b || {})) if (v && (v.t || 0) > ((o[k] && o[k].t) || 0)) o[k] = v;
  return o;
}
// 오늘의 미션: 더 최근 날짜 → 같은 날이면 끝낸 쪽 → 더 나중에 고친 쪽
function pickMs(a, b) {
  if (!a) return b || null; if (!b) return a;
  if (a.d !== b.d) return a.d > b.d ? a : b;
  if (!!a.done !== !!b.done) return a.done ? a : b;
  return (a.t || 0) >= (b.t || 0) ? a : b;
}
export default async function handler(req, res) {
  if (!BASE() || !TOKEN()) return res.status(503).json({ error: "storage-not-connected" });
  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.method === "GET") return res.status(200).json(await read());
    if (req.method === "POST") {
      const b = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
      const cur = await read();
      const days = [...new Set([...((cur.sk || {}).days || []), ...((b.sk || {}).days || [])])].sort().slice(-400);
      const merged = { dn: byT(cur.dn, b.dn), sk: { days }, ms: pickMs(cur.ms, b.ms) };
      await kv(`set/${KEY}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(merged) });
      return res.status(200).json(merged);
    }
    return res.status(405).json({ error: "method-not-allowed" });
  } catch (e) { return res.status(500).json({ error: String(e) }); }
}
