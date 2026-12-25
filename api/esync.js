// 어휘 — 기기끼리 기록을 맞추는 저장소 (suahstudy/eohwi).
// dn: 끝낸 Day, miss: 틀린 낱말, wr: 수아가 쓴 문장, sv: 낱말별 복습 단계, pc: 엄마·아빠 확인, sk: 미션 한 날
const KEY = "eohwi-suah";
const BASE = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
async function kv(path, opts = {}) {
  const r = await fetch(`${BASE()}/${path}`, { ...opts, headers: { Authorization: `Bearer ${TOKEN()}`, ...(opts.headers || {}) } });
  return r.json();
}
const EMPTY = { dn: {}, miss: {}, wr: {}, pc: {}, wq: {}, sv: {}, sk: { days: [] } };
async function read() {
  const j = await kv(`get/${KEY}`);
  if (!j || !j.result) return { ...EMPTY };
  try { return { ...EMPTY, ...JSON.parse(j.result) }; } catch { return { ...EMPTY }; }
}
const stamp = (x) => (x ? Math.max(x.t || 0, x.c || 0) : 0);
function byT(a = {}, b = {}) {
  const o = { ...a };
  for (const [k, v] of Object.entries(b || {})) if (v && stamp(v) > stamp(o[k])) o[k] = v;
  return o;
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
      const merged = { dn: byT(cur.dn, b.dn), miss: byT(cur.miss, b.miss), wr: byT(cur.wr, b.wr), pc: byT(cur.pc, b.pc), wq: byT(cur.wq, b.wq), sv: byT(cur.sv, b.sv), sk: { days } };
      await kv(`set/${KEY}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(merged) });
      return res.status(200).json(merged);
    }
    return res.status(405).json({ error: "method-not-allowed" });
  } catch (e) { return res.status(500).json({ error: String(e) }); }
}
