// Voice message: speech to text in the speaker's language.
import { handler, assertLang, speechToText, HttpError } from "../lib/sarvam.js";

export default handler(async (body, key) => {
  const { audio, language } = body;
  assertLang(language, "language");
  if (!audio || typeof audio !== "string") throw new HttpError(400, "audio (base64 WAV) is required");
  const buf = Buffer.from(audio, "base64");
  if (buf.length > 3_500_000) throw new HttpError(413, "Recording too long. Keep it under 30 seconds.");
  const { transcript } = await speechToText(key, buf, language);
  return { transcript };
});
