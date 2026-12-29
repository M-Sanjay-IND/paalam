// After a call: pull out what the family member shared, so the next call can follow up.
import { handler, chat, extractJson, HttpError } from "../lib/sarvam.js";

export default handler(async (body, key) => {
  const { member, turns } = body;
  if (!member || !member.name) throw new HttpError(400, "member is required");
  if (!Array.isArray(turns) || turns.length === 0) throw new HttpError(400, "turns are required");
  const convo = turns
    .slice(-40)
    .map((t) => `${t.who === "them" ? member.name : "Me"}: ${t.english || t.transcript}`)
    .join("\n");

  const reply = await chat(key, [
    {
      role: "system",
      content:
        "You keep a small, kind memory of family calls. Extract only facts the family member actually said: health, plans, events, feelings, requests. " +
        "Each memory is one short English sentence starting with their name. Also list follow-ups the caller should do. Reply with JSON only.",
    },
    {
      role: "user",
      content: `Call with ${member.name} (${member.relation || "family"}):\n${convo}\n\nReturn {"memories":["..."],"followups":["..."],"mood":"one word for how they seemed"}. Use at most 5 memories and 3 follow-ups. Empty lists are fine.`,
    },
  ]);
  const data = extractJson(reply);
  return {
    memories: Array.isArray(data.memories) ? data.memories.slice(0, 5) : [],
    followups: Array.isArray(data.followups) ? data.followups.slice(0, 3) : [],
    mood: typeof data.mood === "string" ? data.mood : "",
  };
});
