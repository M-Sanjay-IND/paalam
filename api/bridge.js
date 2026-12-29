// One turn of a live conversation: speech in one language, voice out in another.
import { handler, assertLang, speechToText, translate, textToSpeech, HttpError } from "../lib/sarvam.js";

export default handler(async (body, key) => {
  const { audio, from, to, fromGender, toVoice, codec } = body;
  assertLang(from, "from");
  assertLang(to, "to");
  if (!audio || typeof audio !== "string") throw new HttpError(400, "audio (base64 WAV) is required");
  const buf = Buffer.from(audio, "base64");
  if (buf.length > 3_500_000) throw new HttpError(413, "Recording too long. Keep each turn under 30 seconds.");

  const { transcript } = await speechToText(key, buf, from);
  if (!transcript.trim()) return { transcript: "", translation: "", audio: null };
  const translation = await translate(key, transcript, from, to, fromGender);
  const fmt = codec === "mp3" ? "mp3" : "wav";
  const voice = await textToSpeech(key, translation, to, toVoice, fmt);
  return { transcript, translation, audio: voice, codec: fmt };
});
