// 한자 — 기기끼리 기록을 맞추는 저장소 (suahstudy/hanja).
// kn: 한자별 단계 {s,t}, dy: 오늘의 미션, sk: 연속 기록, ex: 모의시험 기록
const KEY = "hanja-suah";
const BASE = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
async function kv(path, opts = {}) {
  const r = await fetch(`${BASE()}/${path}`, { ...opts, headers: { Authorization: `Bearer ${TOKEN()}`, ...(opts.headers || {}) } });
  return r.json();
}
const EMPTY = { kn: {}, dy: null, sk: { n: 0, best: 0, last: "", days: [] }, ex: [] };
async function read() {
  const j = await kv(`get/${KEY}`);
  if (!j || !j.result) return { ...EMPTY };
  try { return { ...EMPTY, ...JSON.parse(j.result) }; } catch { return { ...EMPTY }; }
}
function mergeNew(a = {}, b = {}) {
  const o = { ...a };
  for (const [k, v] of Object.entries(b || {})) if (!o[k] || (v && (v.t || 0) > (o[k].t || 0))) o[k] = v;
  return o;
}
function mergeDaily(a, b) {
  if (!a || !a.d) return b || null;
  if (!b || !b.d) return a;
  if (a.d !== b.d) return b.d > a.d ? b : a;
  // rs: '다시 처음부터' 누른 시각 — 같은 날이면 나중에 다시 시작한 쪽을 통째로 남긴다(도장 찍힌 쪽은 예외)
  if (!!a.stamp !== !!b.stamp) return b.stamp ? b : a;
  if ((a.rs || 0) !== (b.rs || 0)) return (b.rs || 0) > (a.rs || 0) ? b : a;
  return (b.step || 0) > (a.step || 0) ? b : a;
}
function mergeStreak(a = {}, b = {}) {
  const days = [...new Set([...(a.days || []), ...(b.days || [])])].sort().slice(-400);
  const later = (b.last || "") > (a.last || "") ? b : a;
  return { n: later.n || 0, last: later.last || "", best: Math.max(a.best || 0, b.best || 0), days };
}
function mergeEx(a = [], b = []) {
  const m = new Map();
  for (const x of [...a, ...b]) if (x && x.at) m.set(x.at, x);
  return [...m.values()].sort((x, y) => x.at - y.at).slice(-60);
}
export default async function handler(req, res) {
  if (!BASE() || !TOKEN()) return res.status(503).json({ error: "storage-not-connected" });
  try {
    if (req.method === "GET") return res.status(200).json(await read());
    if (req.method === "POST") {
      const b = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
      const cur = await read();
      const g = (b.gt || 0) > (cur.gt || 0) ? b : cur;   // 목표 급수: 나중에 바꾼 쪽
      const merged = { kn: mergeNew(cur.kn, b.kn), dy: mergeDaily(cur.dy, b.dy), sk: mergeStreak(cur.sk, b.sk), ex: mergeEx(cur.ex, b.ex), goal: g.goal || 8, gt: g.gt || 0 };
      await kv(`set/${KEY}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(merged) });
      return res.status(200).json(merged);
    }
    return res.status(405).json({ error: "method-not-allowed" });
  } catch (e) { return res.status(500).json({ error: String(e) }); }
}
