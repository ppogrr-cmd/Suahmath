// 아카이브 — 수아의 글·그림·만들기 기록 (suahstudy/archive)
// 저장 구조 (사진이 커서 한 덩어리에 다 넣지 않고 나눠 둔다)
//   archive-suah:index          → 목록 [{id, kind, title, date, memo, n(사진 수), len(글 길이), t}]
//   archive-suah:item:<id>      → {id, kind, title, date, memo, text, n, t}
//   archive-suah:thumb:<id>     → 작은 사진(data URL)
//   archive-suah:img:<id>:<k>   → 큰 사진(data URL)
// GET                 → {items:[...]}
// GET ?id=ID          → 한 작품 전체(글 포함)
// GET ?thumb=ID       → 작은 사진 / GET ?img=ID&k=0 → 큰 사진   (바뀌지 않으니 오래 캐시)
// POST {op:"add", item, thumb}      → 새 작품 (사진은 따로 올린다)
// POST {op:"img", id, k, data}      → 사진 한 장
// POST {op:"edit", id, item}        → 제목·날짜·종류·한마디·글 고치기
// POST {op:"del", id, pin}          → 지우기 (엄마·아빠 비밀번호)
import { createHash } from "crypto";
const P = "archive-suah";
const PIN_HASH = "891077c6d68673c94b7fa9e60b4f3678a6cc3f9ed8c8859e108d12632a531739";
const pinOk = (p) => createHash("sha256").update("suahstudy-reward:" + String(p || "")).digest("hex") === PIN_HASH;
const BASE = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
async function kv(path, opts = {}) {
  const r = await fetch(`${BASE()}/${path}`, { ...opts, headers: { Authorization: `Bearer ${TOKEN()}`, ...(opts.headers || {}) } });
  return r.json();
}
const get = async (k) => { const j = await kv(`get/${encodeURIComponent(k)}`); return j && j.result != null ? j.result : null; };
const set = (k, v) => kv(`set/${encodeURIComponent(k)}`, { method: "POST", headers: { "Content-Type": "text/plain" }, body: typeof v === "string" ? v : JSON.stringify(v) });
const del = (k) => kv(`del/${encodeURIComponent(k)}`);
async function gone() { const s = await get(`${P}:gone`); try { return s ? JSON.parse(s) : []; } catch { return []; } }
async function index() { const s = await get(`${P}:index`); try { return s ? JSON.parse(s) : []; } catch { return []; } }

export const config = { api: { bodyParser: { sizeLimit: "4mb" } } };
const KINDS = ["write", "draw", "make"];
const ID = /^[a-z0-9-]{6,32}$/;
const SEED = /^seed-[a-z0-9-]{4,24}$/;
// 잘못 나눠 올렸다가 합친 어릴 적 작품 — 비밀번호 없이 정리할 수 있는 것은 이 목록뿐
const RETIRE = new Set(["seed-261216-1", "seed-261216-2"]);   // 어릴 적 작품(사이트에 들어 있는 사진)을 옮겨 올 때 쓰는 고정 id
const str = (x, n) => String(x == null ? "" : x).slice(0, n);
const day = (x) => (/^\d{4}-\d{2}-\d{2}$/.test(x || "") ? x : new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10));
function clean(it = {}, old = {}) {
  return {
    kind: KINDS.includes(it.kind) ? it.kind : old.kind || "draw",
    title: str(it.title ?? old.title, 60).trim() || "제목 없음",
    date: day(it.date ?? old.date),
    memo: str(it.memo ?? old.memo, 400),
    text: str(it.text ?? old.text, 20000),
  };
}
const isImg = (d) => typeof d === "string" && /^data:image\/(jpeg|png|webp);base64,/.test(d);

export default async function handler(req, res) {
  if (!BASE() || !TOKEN()) return res.status(503).json({ error: "storage-not-connected" });
  try {
    if (req.method === "GET") {
      const q = req.query || {};
      if (q.thumb || q.img) {
        const id = String(q.thumb || q.img);
        if (!ID.test(id)) return res.status(400).end();
        const d = await get(q.thumb ? `${P}:thumb:${id}` : `${P}:img:${id}:${Number(q.k) || 0}`);
        if (!d) { res.setHeader("Cache-Control", "no-store"); return res.status(404).end(); }
        const m = /^data:(image\/\w+);base64,(.*)$/.exec(d);
        res.setHeader("Content-Type", m[1]);
        res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        return res.status(200).send(Buffer.from(m[2], "base64"));
      }
      res.setHeader("Cache-Control", "no-store");
      if (q.id) {
        const s = await get(`${P}:item:${q.id}`);
        return s ? res.status(200).json(JSON.parse(s)) : res.status(404).json({ error: "not-found" });
      }
      return res.status(200).json({ items: await index(), gone: await gone() });
    }
    if (req.method !== "POST") return res.status(405).json({ error: "method-not-allowed" });
    res.setHeader("Cache-Control", "no-store");
    const b = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};

    if (b.op === "add") {
      let id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
      if (b.id && SEED.test(b.id)) {                       // 어릴 적 작품 옮기기: 이미 있거나 지운 거면 건너뜀
        id = b.id;
        const [cur, g] = await Promise.all([index(), gone()]);
        if (cur.some((x) => x.id === id) || g.includes(id)) return res.status(200).json({ id, exists: true, items: cur });
      }
      const n = Math.max(0, Math.min(4, Number(b.n) || 0));
      const it = { id, ...clean(b.item), n, t: Date.now() };
      if (b.thumb && isImg(b.thumb)) await set(`${P}:thumb:${id}`, b.thumb);
      await set(`${P}:item:${id}`, it);
      const list = (await index()).filter((x) => x.id !== id);
      list.push({ id, kind: it.kind, title: it.title, date: it.date, memo: it.memo, n, len: it.text.length, pre: it.text.slice(0, 120), thumb: !!b.thumb, t: it.t });
      await set(`${P}:index`, list);
      return res.status(200).json({ id, items: list });
    }
    if (b.op === "img") {
      if (!ID.test(b.id || "") || !isImg(b.data)) return res.status(400).json({ error: "bad-image" });
      const k = Math.max(0, Math.min(3, Number(b.k) || 0));
      await set(`${P}:img:${b.id}:${k}`, b.data);
      return res.status(200).json({ ok: true });
    }
    if (b.op === "edit") {
      if (!ID.test(b.id || "")) return res.status(400).json({ error: "bad-id" });
      const s = await get(`${P}:item:${b.id}`); if (!s) return res.status(404).json({ error: "not-found" });
      const old = JSON.parse(s), it = { ...old, ...clean(b.item, old) };
      await set(`${P}:item:${b.id}`, it);
      const list = (await index()).map((x) => x.id === b.id ? { ...x, kind: it.kind, title: it.title, date: it.date, memo: it.memo, len: it.text.length, pre: it.text.slice(0, 120) } : x);
      await set(`${P}:index`, list);
      return res.status(200).json({ item: it, items: list });
    }
    if (b.op === "del" || (b.op === "retire" && RETIRE.has(b.id))) {
      if (b.op === "del" && !pinOk(b.pin)) return res.status(403).json({ error: "bad-pin" });
      if (!ID.test(b.id || "")) return res.status(400).json({ error: "bad-id" });
      const s = await get(`${P}:item:${b.id}`); const n = s ? JSON.parse(s).n || 0 : 4;
      await Promise.all([del(`${P}:item:${b.id}`), del(`${P}:thumb:${b.id}`), ...Array.from({ length: n }, (_, k) => del(`${P}:img:${b.id}:${k}`))]);
      const list = (await index()).filter((x) => x.id !== b.id);
      await set(`${P}:index`, list);
      if (SEED.test(b.id)) { const g = await gone(); if (!g.includes(b.id)) { g.push(b.id); await set(`${P}:gone`, g); } }   // 지운 어릴 적 작품은 다시 옮기지 않음
      return res.status(200).json({ items: list });
    }
    return res.status(400).json({ error: "bad-op" });
  } catch (e) { return res.status(500).json({ error: String(e) }); }
}
