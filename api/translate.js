// Translate one chat message into the other person's language.
import { handler, assertLang, translate, HttpError } from "../lib/sarvam.js";

export default handler(async (body, key) => {
  const { text, from, to, gender, script } = body;
  assertLang(from, "from");
  assertLang(to, "to");
  if (!text || !String(text).trim()) throw new HttpError(400, "text is required");
  const translation = await translate(key, String(text).slice(0, 1000), from, to, gender, script === "roman" ? "roman" : undefined);
  return { translation };
});
