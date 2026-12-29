// Turn typed text into speech in a family member's language (voice postcards, practice phrases).
import { handler, assertLang, translate, textToSpeech, HttpError } from "../lib/sarvam.js";

export default handler(async (body, key) => {
  const { text, from, to, voice, codec, pace, gender, skipTranslate } = body;
  assertLang(to, "to");
  if (!text || !String(text).trim()) throw new HttpError(400, "text is required");
  let out = String(text).slice(0, 1000);
  if (!skipTranslate) {
    assertLang(from, "from");
    out = await translate(key, out, from, to, gender);
  }
  const fmt = codec === "mp3" ? "mp3" : "wav";
  const speed = typeof pace === "number" && pace >= 0.5 && pace <= 2 ? pace : 1.0;
  const audio = await textToSpeech(key, out, to, voice, fmt, speed);
  return { translation: out, audio, codec: fmt };
});
