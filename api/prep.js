// Call prep: warm, specific conversation starters for the next call, in both languages.
import { handler, assertLang, chat, extractJson, LANGS, HttpError } from "../lib/sarvam.js";

export default handler(async (body, key) => {
  const { member, myLanguage } = body;
  if (!member || !member.name) throw new HttpError(400, "member is required");
  assertLang(member.language, "member.language");
  assertLang(myLanguage, "myLanguage");
  const theirLang = LANGS[member.language];
  const myLang = LANGS[myLanguage];
  const memories = (member.memories || []).slice(-12).map((m) => `- ${m.text} (${m.date || "earlier"})`).join("\n") || "- none yet";
  const daysSince = member.lastTalked ? Math.round((Date.now() - new Date(member.lastTalked).getTime()) / 86400000) : null;

  const system =
    "You help young Indians stay close to family members who speak a different language. " +
    "You write short, warm, natural conversation starters that a grandchild or child would really say on a phone call. " +
    "Be specific to the memories given. Never invent facts about the family member. Reply with JSON only.";
  const user = `Family member: ${member.name} (${member.relation || "family"}). They speak ${theirLang}.
About them: ${member.notes || "no notes"}
Things they told me on earlier calls:
${memories}
Days since we last talked: ${daysSince === null ? "unknown" : daysSince}
Today's date: ${new Date().toISOString().slice(0, 10)}

Give me 4 conversation starters for my next call. At least two must follow up on the earlier things they told me, if there are any.
Also give one short tip for the call.
Return exactly this JSON shape:
{"starters":[{"mine":"starter in ${myLang}","theirs":"same starter in natural spoken ${theirLang}, in ${theirLang} script","why":"5-10 words on why this one"}],"tip":"one sentence in ${myLang}"}`;

  const reply = await chat(key, [
    { role: "system", content: system },
    { role: "user", content: user },
  ]);
  const data = extractJson(reply);
  if (!Array.isArray(data.starters)) throw new HttpError(502, "Unexpected reply from the model");
  return { starters: data.starters.slice(0, 4), tip: data.tip || "" };
});
