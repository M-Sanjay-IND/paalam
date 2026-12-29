// Thin wrapper around the Sarvam AI REST APIs used by Paalam.
// The API key never reaches the browser when SARVAM_API_KEY is set on the server.
// For local testing without a server key, the browser may send its own key in
// the x-sarvam-key header (stored only in that browser's localStorage).

const BASE = "https://api.sarvam.ai";

export const LANGS = {
  "en-IN": "English",
  "hi-IN": "Hindi",
  "ta-IN": "Tamil",
  "te-IN": "Telugu",
  "kn-IN": "Kannada",
  "ml-IN": "Malayalam",
  "bn-IN": "Bengali",
  "mr-IN": "Marathi",
  "gu-IN": "Gujarati",
  "pa-IN": "Punjabi",
  "od-IN": "Odia",
};

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function getKey(req) {
  const key = process.env.SARVAM_API_KEY || req.headers["x-sarvam-key"];
  if (!key) {
    throw new HttpError(401, "No Sarvam API key. Set SARVAM_API_KEY on the server or add your key in Settings.");
  }
  return String(key).trim();
}

export function assertLang(code, field) {
  if (!LANGS[code]) throw new HttpError(400, `Unsupported ${field}: ${code}`);
}

async function sarvamFetch(path, key, init) {
  const res = await fetch(BASE + path, {
    ...init,
    headers: { "api-subscription-key": key, ...(init.headers || {}) },
  });
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = { raw: text };
  }
  if (!res.ok) {
    const msg =
      (data && data.error && (data.error.message || data.error)) ||
      data.message ||
      data.detail ||
      text ||
      res.statusText;
    const hint =
      res.status === 403 ? " (check the API key)" : res.status === 402 ? " (Sarvam credits are empty)" : "";
    throw new HttpError(res.status, `Sarvam ${path} ${res.status}: ${typeof msg === "string" ? msg : JSON.stringify(msg)}${hint}`);
  }
  return data;
}

// Speech to text with Saaras v4. audio is a Buffer holding a WAV file.
export async function speechToText(key, audio, languageCode) {
  const form = new FormData();
  form.append("file", new Blob([audio], { type: "audio/wav" }), "speech.wav");
  form.append("model", "saaras:v4");
  form.append("mode", "transcribe");
  if (languageCode) form.append("language_code", languageCode);
  const data = await sarvamFetch("/speech-to-text", key, { method: "POST", body: form });
  return { transcript: data.transcript || "", language_code: data.language_code || languageCode };
}

// Translation with Mayura v1 in a spoken, everyday register.
export async function translate(key, text, source, target, speakerGender) {
  if (source === target) return text;
  const body = {
    input: text.slice(0, 1000),
    source_language_code: source,
    target_language_code: target,
    model: "mayura:v1",
    mode: "modern-colloquial",
  };
  if (speakerGender === "Male" || speakerGender === "Female") body.speaker_gender = speakerGender;
  const data = await sarvamFetch("/translate", key, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return data.translated_text || "";
}

// Text to speech with Bulbul v3. Returns base64 audio.
export async function textToSpeech(key, text, languageCode, speaker, codec = "wav", pace = 1.0) {
  const data = await sarvamFetch("/text-to-speech", key, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text: text.slice(0, 2500),
      language_code: languageCode,
      model: "bulbul:v3",
      speaker: speaker || "shubh",
      pace,
      speech_sample_rate: 24000,
      output_audio_codec: codec,
    }),
  });
  if (!data.audios || !data.audios[0]) throw new HttpError(502, "Sarvam returned no audio");
  return data.audios[0];
}

// Chat with Sarvam 105B (conversations variant: fast, no reasoning trace).
export async function chat(key, messages, maxTokens = 900) {
  const data = await sarvamFetch("/v2/chat/completions", key, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "sarvam-105b-conversations",
      messages,
      max_tokens: maxTokens,
      temperature: 0.7,
    }),
  });
  const content = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
  if (!content) throw new HttpError(502, "Sarvam chat returned no content");
  return content;
}

// Pull the first JSON object or array out of a model reply.
export function extractJson(text) {
  const cleaned = text.replace(/<think>[\s\S]*?<\/think>/g, "").replace(/```(?:json)?/g, "");
  const start = cleaned.search(/[\[{]/);
  if (start === -1) throw new HttpError(502, "Model reply had no JSON");
  const open = cleaned[start];
  const close = open === "{" ? "}" : "]";
  const end = cleaned.lastIndexOf(close);
  return JSON.parse(cleaned.slice(start, end + 1));
}

export async function readJson(req) {
  if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)) return req.body;
  if (typeof req.body === "string") return JSON.parse(req.body || "{}");
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : {};
}

export function handler(fn) {
  return async (req, res) => {
    if (req.method !== "POST") {
      res.statusCode = 405;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ error: "POST only" }));
      return;
    }
    try {
      const body = await readJson(req);
      const key = getKey(req);
      const out = await fn(body, key);
      res.statusCode = 200;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify(out));
    } catch (err) {
      res.statusCode = err.status && err.status >= 400 && err.status < 600 ? err.status : 500;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ error: err.message || "Server error" }));
    }
  };
}
