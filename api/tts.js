// 영어 AI 음성 (Azure Neural TTS). 한 번 만든 소리는 Upstash에 저장해 두고 다시 쓴다.
//   GET /api/tts?t=문장&r=0.9&v=ana   → audio/mpeg
//   GET /api/tts?ping=1                → { ok, key, region }
import crypto from "crypto";
const BASE = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const VOICES = { ana: "en-US-AnaNeural", ava: "en-US-AvaNeural", jenny: "en-US-JennyNeural", emma: "en-US-EmmaNeural", aria: "en-US-AriaNeural", andrew: "en-US-AndrewNeural", sunhi: "ko-KR-SunHiNeural" };
async function kv(cmd) {
  const r = await fetch(BASE(), { method: "POST", headers: { Authorization: `Bearer ${TOKEN()}`, "Content-Type": "application/json" }, body: JSON.stringify(cmd) });
  return r.json();
}
const xml = (s) => s.replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" }[c]));

export default async function handler(req, res) {
  const q = req.query || {};
  const KEY = process.env.AZURE_SPEECH_KEY, REG = process.env.AZURE_SPEECH_REGION || "koreacentral";
  if (q.ping) return res.status(200).json({ ok: true, key: !!KEY, region: REG, store: !!BASE() });
  if (!KEY) return res.status(503).json({ error: "no-key" });
  const text = String(q.t || "").replace(/\*\*/g, "").replace(/\s+/g, " ").trim().slice(0, 400);
  if (!text) return res.status(400).json({ error: "no-text" });
  const voice = VOICES[q.v] || VOICES.aria;
  const rate = Math.max(0.5, Math.min(1.3, parseFloat(q.r) || 1));
  const id = crypto.createHash("sha1").update(`${voice}|${rate.toFixed(2)}|${text}`).digest("hex");
  const key = `tts:${id}`;
  try {
    let b64 = null;
    if (BASE()) { const j = await kv(["GET", key]); b64 = j && j.result; }
    if (!b64) {
      const ssml = `<speak version="1.0" xml:lang="${voice.slice(0, 5)}"><voice name="${voice}"><prosody rate="${Math.round((rate - 1) * 100)}%">${xml(text)}</prosody></voice></speak>`;
      const r = await fetch(`https://${REG}.tts.speech.microsoft.com/cognitiveservices/v1`, {
        method: "POST",
        headers: { "Ocp-Apim-Subscription-Key": KEY, "Content-Type": "application/ssml+xml", "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3", "User-Agent": "suahstudy" },
        body: ssml,
      });
      if (!r.ok) return res.status(502).json({ error: "azure", status: r.status });
      b64 = Buffer.from(await r.arrayBuffer()).toString("base64");
      if (BASE()) await kv(["SET", key, b64]);
    }
    const buf = Buffer.from(b64, "base64");
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    return res.status(200).send(buf);
  } catch (e) {
    return res.status(500).json({ error: String(e && e.message || e) });
  }
}
