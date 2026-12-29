// Paalam: sign-in, private real-time chats, translated text and voice, call prep.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { recordWav } from "./recorder.js";
import { mountCharacters, thatha, amma } from "./characters.js";

const LANGS = {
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
const VOICE = { Male: "shubh", Female: "ishita" };

// ---------- helpers ----------
const $ = (sel) => document.querySelector(sel);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
function toast(msg, isError = false) {
  const t = $("#toast");
  t.textContent = msg;
  t.className = "toast" + (isError ? " error" : "");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.add("hidden"), isError ? 6000 : 2800);
}
const initial = (name) => (name || "?").trim()[0]?.toUpperCase() || "?";
function timeLabel(iso) {
  const d = new Date(iso);
  const today = new Date();
  if (d.toDateString() === today.toDateString()) return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  return d.toLocaleDateString([], { day: "numeric", month: "short" });
}
const blobToBase64 = (blob) =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1]);
    r.onerror = reject;
    r.readAsDataURL(blob);
  });
function audioUrl(b64, codec = "wav") {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return URL.createObjectURL(new Blob([bytes], { type: codec === "mp3" ? "audio/mpeg" : "audio/wav" }));
}

// One shared player, unlocked on the first tap, so phones allow playback after a network call.
const player = new Audio();
let unlocked = false;
document.addEventListener(
  "click",
  () => {
    if (unlocked) return;
    unlocked = true;
    player.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
    player.play().catch(() => {});
  },
  { capture: true }
);
function play(url, onEnd) {
  if (!url) return;
  player.pause();
  player.src = url;
  player.onended = onEnd || null;
  player.play().catch(() => toast("Tap play again to hear it"));
}

// ---------- setup ----------
const cfg = await fetch("/api/config").then((r) => r.json()).catch(() => ({}));
if (!cfg.supabaseUrl) {
  document.body.innerHTML = `<p style="padding:24px">Paalam isn't configured yet: ${esc(cfg.error || "missing server settings")}.</p>`;
  throw new Error("missing config");
}
const sb = createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);

async function api(path, body) {
  const { data } = await sb.auth.getSession();
  const token = data.session?.access_token;
  const res = await fetch(`/api/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  const out = await res.json().catch(() => ({ error: `Server error ${res.status}` }));
  if (!res.ok) throw new Error(out.error || `Request failed (${res.status})`);
  return out;
}

mountCharacters();

document.querySelectorAll(".lang-select").forEach((sel) => {
  sel.innerHTML =
    (sel.classList.contains("optional") ? `<option value="">Same as the people I chat with</option>` : "") +
    Object.entries(LANGS).map(([c, n]) => `<option value="${c}">${n}</option>`).join("");
});

// ---------- state ----------
let me = null; // my profile row
let chats = []; // [{id, other, last}]
let activeChat = null;
let messages = [];
let channel = null;
let reactions = new Map(); // message id -> [{user_id, emoji}]
let reactionsOn = true;
let freshId = null;

function show(view) {
  document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === `view-${view}`));
  window.scrollTo({ top: 0 });
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-back]");
  if (!b) return;
  if (b.dataset.back === "chat" && activeChat) return openChat(activeChat.id);
  goChats();
});

// ---------- auth ----------
let mode = "signin";
document.querySelectorAll(".tab").forEach((t) =>
  t.addEventListener("click", () => {
    mode = t.dataset.mode;
    document.querySelectorAll(".tab").forEach((x) => x.classList.toggle("active", x === t));
    document.querySelector(".signup-only").classList.toggle("hidden", mode !== "signup");
    $("#auth-submit").textContent = mode === "signup" ? "Create account" : "Sign in";
    $("#auth-form").elements.password.autocomplete = mode === "signup" ? "new-password" : "current-password";
  })
);
$("#auth-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target.elements;
  const btn = $("#auth-submit");
  btn.disabled = true;
  try {
    if (mode === "signup") {
      const { data, error } = await sb.auth.signUp({
        email: f.email.value.trim(),
        password: f.password.value,
        options: { data: { name: f.name.value.trim() }, emailRedirectTo: location.origin },
      });
      if (error) throw error;
      if (!data.session) {
        const note = $("#auth-note");
        note.textContent = "Check your email and tap the confirmation link, then sign in here.";
        note.classList.remove("hidden");
      }
    } else {
      const { error } = await sb.auth.signInWithPassword({ email: f.email.value.trim(), password: f.password.value });
      if (error) throw error;
    }
  } catch (err) {
    toast(err.message, true);
  } finally {
    btn.disabled = false;
  }
});
$("#google-btn").addEventListener("click", async () => {
  const { error } = await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin } });
  if (error) toast(error.message.includes("not enabled") ? "Google sign-in isn't switched on yet. Use email for now." : error.message, true);
});
$("#sign-out").addEventListener("click", async () => {
  await sb.auth.signOut();
});

sb.auth.onAuthStateChange((_event, session) => {
  setTimeout(() => (session ? enter(session.user) : leave()), 0);
});

let entering = null;
async function enter(user) {
  if (me && me.id === user.id) return;
  if (entering === user.id) return;
  entering = user.id;
  let { data: profile } = await sb.from("profiles").select("*").eq("id", user.id).maybeSingle();
  if (!profile) {
    // The sign-up trigger normally makes this row; wait a moment and try once more.
    await new Promise((r) => setTimeout(r, 800));
    ({ data: profile } = await sb.from("profiles").select("*").eq("id", user.id).maybeSingle());
  }
  me = profile || { id: user.id, email: user.email, name: user.email.split("@")[0], language: "en-IN", gender: "Male" };
  $("#view-auth").classList.remove("active");
  $("#shell").classList.remove("hidden");
  $(".me-avatar").textContent = initial(me.name);
  entering = null;
  subscribe();
  const firstTime = !localStorage.getItem(`paalam.seen.${me.id}`);
  if (firstTime) {
    localStorage.setItem(`paalam.seen.${me.id}`, "1");
    openProfile();
    toast("Pick your language and voice first");
  } else goChats();
}
function leave() {
  me = null;
  chats = [];
  activeChat = null;
  if (channel) sb.removeChannel(channel);
  channel = null;
  $("#shell").classList.add("hidden");
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
  $("#view-auth").classList.add("active");
}

// ---------- profile ----------
function openProfile() {
  const f = $("#profile-form").elements;
  f.name.value = me.name || "";
  f.language.value = me.language;
  f.gender.value = me.gender;
  f.native_language.value = me.native_language || "";
  $("#profile-email").textContent = `Signed in as ${me.email}`;
  show("profile");
}
$("#open-profile").addEventListener("click", openProfile);
$("#profile-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target.elements;
  const patch = { name: f.name.value.trim(), language: f.language.value, gender: f.gender.value, native_language: f.native_language.value || null };
  let { error } = await sb.from("profiles").update(patch).eq("id", me.id);
  if (error && /native_language/.test(error.message)) {
    // The family-language column isn't in this database yet: save the rest.
    delete patch.native_language;
    ({ error } = await sb.from("profiles").update(patch).eq("id", me.id));
  }
  if (error) return toast(error.message, true);
  Object.assign(me, patch);
  $(".me-avatar").textContent = initial(me.name);
  toast("Saved");
  goChats();
});

// ---------- chat list ----------
async function loadChats() {
  const { data: mine, error } = await sb.from("members").select("conversation_id").eq("user_id", me.id);
  if (error) return toast(error.message, true);
  const ids = mine.map((m) => m.conversation_id);
  if (!ids.length) return (chats = []);
  const [{ data: others }, { data: lasts }] = await Promise.all([
    sb.from("members").select("conversation_id, profiles(id, name, email, language, gender)").in("conversation_id", ids).neq("user_id", me.id),
    sb.from("messages").select("*").in("conversation_id", ids).order("created_at", { ascending: false }).limit(200),
  ]);
  chats = ids.map((id) => ({
    id,
    other: (others || []).find((o) => o.conversation_id === id)?.profiles,
    last: (lasts || []).find((m) => m.conversation_id === id) || null,
  }));
  chats.sort((a, b) => (b.last?.created_at || "").localeCompare(a.last?.created_at || ""));
}
function previewText(m) {
  if (!m) return "Say hello";
  const text = m.sender_id === me.id ? m.body : m.translated_lang === me.language && m.translated ? m.translated : m.body;
  return (m.sender_id === me.id ? "You: " : "") + (m.kind === "voice" ? "🎤 " : "") + text;
}
function renderChats() {
  const list = $("#chat-list");
  if (!chats.length) {
    list.innerHTML = `<div class="empty art"><img src="img/grandson.webp" alt="" width="1200" height="675" /><p>No chats yet. Start one with a family member's email above.</p></div>`;
    return;
  }
  list.innerHTML = chats
    .map(
      (c, i) => `<button class="chat-row" data-chat="${c.id}" style="--i:${i}">
        <div class="avatar">${esc(initial(c.other?.name))}</div>
        <div class="chat-row-main">
          <div class="chat-row-top"><strong>${esc(c.other?.name || "Unknown")}</strong><span class="muted small">${c.last ? timeLabel(c.last.created_at) : ""}</span></div>
          <div class="chat-row-sub"><span class="badge">${esc(LANGS[c.other?.language] || "")}</span><span class="preview">${esc(previewText(c.last))}</span></div>
        </div>
      </button>`
    )
    .join("");
}
$("#chat-list").addEventListener("click", (e) => {
  const b = e.target.closest("[data-chat]");
  if (b) openChat(b.dataset.chat);
});
async function goChats() {
  activeChat = null;
  show("chats");
  await loadChats();
  renderChats();
  renderFamily();
  renderWord();
}
$("#back-to-chats").addEventListener("click", goChats);
$("#new-chat").addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = $("#new-chat-email").value.trim();
  const { data, error } = await sb.rpc("start_conversation", { other_email: email });
  if (error) return toast(error.message, true);
  $("#new-chat-email").value = "";
  await loadChats();
  openChat(data);
});


// ---------- word of the day ----------
const WORDS = {
  "ta-IN": [
    ["வணக்கம்", "vanakkam", "Hello, with respect"],
    ["சாப்பிட்டீங்களா?", "saapteengala?", "Have you eaten? (how families say they care)"],
    ["அன்பு", "anbu", "Love"],
    ["நன்றி", "nandri", "Thank you"],
    ["பாட்டி", "paati", "Grandmother"],
    ["தாத்தா", "thaatha", "Grandfather"],
    ["சந்தோஷம்", "santhosham", "Happiness"],
    ["மிஸ் பண்றேன்", "miss panren", "I miss you"],
  ],
  "hi-IN": [
    ["नमस्ते", "namaste", "Hello, with respect"],
    ["खाना खाया?", "khaana khaaya?", "Have you eaten?"],
    ["प्यार", "pyaar", "Love"],
    ["धन्यवाद", "dhanyavaad", "Thank you"],
    ["दादी", "daadi", "Grandmother (father's mother)"],
    ["नानी", "naani", "Grandmother (mother's mother)"],
    ["खुशी", "khushi", "Happiness"],
  ],
};
// For languages without a hand-picked list, these family words are translated by Mayura and cached.
const BASE_WORDS = [
  ["Hello", "Hello"],
  ["Have you eaten?", "How families say they care"],
  ["Love", "Love"],
  ["Thank you", "Thank you"],
  ["Grandmother", "Grandmother"],
  ["Grandfather", "Grandfather"],
  ["Happiness", "Happiness"],
  ["I miss you", "I miss you"],
];
let wordIndex = Math.floor(Date.now() / 86400000);
let wordAudio = null;
function wordLang() {
  if (me?.native_language && LANGS[me.native_language]) return me.native_language;
  const other = chats.map((c) => c.other?.language).find((l) => l && l !== me?.language);
  return other || (me?.language === "ta-IN" ? "hi-IN" : "ta-IN");
}
async function wordFor(lang, index) {
  const curated = WORDS[lang];
  if (curated) return curated[((index % curated.length) + curated.length) % curated.length];
  const [en, meaning] = BASE_WORDS[((index % BASE_WORDS.length) + BASE_WORDS.length) % BASE_WORDS.length];
  if (lang === "en-IN") return [en, "", meaning];
  const cacheKey = `paalam.word.${lang}.${en}`;
  const cached = localStorage.getItem(cacheKey);
  if (cached) return JSON.parse(cached);
  const [{ translation: native }, { translation: roman }] = await Promise.all([
    api("translate", { text: en, from: "en-IN", to: lang }),
    api("translate", { text: en, from: "en-IN", to: lang, script: "roman" }),
  ]);
  const out = [native, roman, meaning];
  localStorage.setItem(cacheKey, JSON.stringify(out));
  return out;
}
async function renderWord() {
  const lang = wordLang();
  const idx = wordIndex;
  $("#word-native").textContent = "…";
  let native, roman, meaning;
  try {
    [native, roman, meaning] = await wordFor(lang, idx);
  } catch (err) {
    $("#word-native").textContent = "";
    $("#word-meaning").textContent = "";
    return toast(err.message, true);
  }
  if (idx !== wordIndex) return;
  // Show the meaning in the person's own app language.
  if (me.language !== "en-IN") {
    try {
      const key = `paalam.meaning.${me.language}.${meaning}`;
      const hit = localStorage.getItem(key);
      const m = hit || (await api("translate", { text: meaning, from: "en-IN", to: me.language })).translation;
      if (!hit) localStorage.setItem(key, m);
      meaning = m;
    } catch {}
  }
  $("#word-native").textContent = native;
  $("#word-roman").textContent = roman;
  $("#word-meaning").textContent = meaning;
  $("#word-lang").textContent = LANGS[lang];
  $("#word-face").classList.remove("flipped");
  $("#word-card").classList.remove("pop");
  void $("#word-card").offsetWidth;
  $("#word-card").classList.add("pop");
  wordAudio = null;
}
$("#word-face").addEventListener("click", () => $("#word-face").classList.toggle("flipped"));
$("#word-next").addEventListener("click", () => {
  wordIndex++;
  renderWord();
});
$("#word-hear").addEventListener("click", async () => {
  const btn = $("#word-hear");
  if (wordAudio) return play(wordAudio);
  btn.disabled = true;
  try {
    const lang = wordLang();
    const res = await api("speak", { text: $("#word-native").textContent, to: lang, voice: VOICE.Female, skipTranslate: true, pace: 0.85 });
    wordAudio = audioUrl(res.audio, res.codec);
    play(wordAudio);
  } catch (err) {
    toast(err.message, true);
  } finally {
    btn.disabled = false;
  }
});

// ---------- family tree ----------
function renderFamily() {
  const tree = $("#family-tree");
  const people = chats.filter((c) => c.other);
  const node = (c) => `<button class="fam-node" data-chat="${c.id}" style="--d:${Math.random().toFixed(2)}s">
      <span class="avatar">${esc(initial(c.other.name))}</span><span class="fam-name">${esc(c.other.name)}</span><span class="badge">${esc(LANGS[c.other.language] || "")}</span></button>`;
  const invite = (who, art) => `<button class="fam-node invite" data-invite="${who}"><span class="fam-art">${art}</span><span class="fam-name">Add ${who}</span></button>`;
  tree.innerHTML = `
    <div class="fam-row elders">${people.length ? people.map(node).join("") : invite("Thatha", thatha) + invite("Amma", amma)}</div>
    <svg class="fam-lines" viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden="true"><path d="M20 4 Q150 46 280 4" /></svg>
    <div class="fam-row"><div class="fam-node me"><span class="avatar">${esc(initial(me.name))}</span><span class="fam-name">You</span></div></div>`;
}
$("#family-tree").addEventListener("click", (e) => {
  const n = e.target.closest("[data-chat]");
  if (n) return openChat(n.dataset.chat);
  const inv = e.target.closest("[data-invite]");
  if (inv) {
    const input = $("#new-chat-email");
    input.focus();
    input.placeholder = `${inv.dataset.invite}'s email`;
  }
});

// ---------- one chat ----------
async function openChat(id) {
  if (!chats.find((c) => c.id === id)) await loadChats();
  activeChat = chats.find((c) => c.id === id);
  if (!activeChat) return toast("Chat not found", true);
  const o = activeChat.other;
  $("#chat-avatar").textContent = initial(o.name);
  $("#chat-name").textContent = `Talking with ${o.name}`;
  $("#chat-langs").textContent = `You write ${LANGS[me.language]} · ${o.name} reads ${LANGS[o.language]}`;
  $("#composer-input").placeholder = `Message in ${LANGS[me.language]}`;
  show("chat");
  $("#messages").innerHTML = `<div class="empty">Loading…</div>`;
  const { data, error } = await sb.from("messages").select("*").eq("conversation_id", id).order("created_at").limit(300);
  if (error) return toast(error.message, true);
  messages = data;
  await loadReactions();
  renderMessages();
}
async function loadReactions() {
  reactions = new Map();
  if (!reactionsOn || !messages.length) return;
  const { data, error } = await sb.from("reactions").select("message_id, user_id, emoji").in("message_id", messages.map((m) => m.id));
  if (error) {
    reactionsOn = false;
    return;
  }
  for (const r of data) {
    if (!reactions.has(r.message_id)) reactions.set(r.message_id, []);
    reactions.get(r.message_id).push(r);
  }
}

// What I should see for a message: the version in my language first, the other one under it.
function views(m) {
  const mine = m.sender_id === me.id;
  if (mine) return { main: m.body, sub: m.translated, mainLang: m.body_lang, subLang: m.translated_lang };
  if (m.translated && m.translated_lang === me.language) return { main: m.body, sub: m.translated, mainLang: m.body_lang, subLang: m.translated_lang, hearText: m.translated, hearLang: m.translated_lang };
  return { main: m.body, sub: "", mainLang: m.body_lang, subLang: m.body_lang };
}
function bars(seed) {
  let h = 0;
  for (const ch of String(seed)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  let out = "";
  for (let i = 0; i < 28; i++) {
    h = (h * 1103515245 + 12345) >>> 0;
    out += `<i style="height:${6 + (h % 18)}px"></i>`;
  }
  return out;
}
function messageHtml(m) {
  const mine = m.sender_id === me.id;
  const v = views(m);
  const voice = m.kind === "voice" ? `<button class="voice" data-hear="${m.id}" aria-label="Play voice"><span class="pp">▶</span><span class="wave">${bars(m.id)}</span></button>` : "";
  const rs = reactions.get(m.id) || [];
  const counts = {};
  rs.forEach((r) => (counts[r.emoji] = (counts[r.emoji] || 0) + 1));
  const chips = Object.entries(counts)
    .map(([e, n]) => `<span class="react-chip${rs.some((r) => r.user_id === me.id && r.emoji === e) ? " mine" : ""}">${e}${n > 1 ? " " + n : ""}</span>`)
    .join("");
  return `<div class="bubble ${mine ? "me" : "them"}${m.id === freshId ? " fresh" : ""}${chips ? " has-react" : ""}" data-id="${m.id}">
      ${chips ? `<div class="reacts">${chips}</div>` : ""}
      ${voice}
      <div class="orig">${esc(v.main)}</div>
      ${v.sub ? `<div class="trans">${esc(v.sub)}</div>` : ""}
      <div class="meta">${m.kind !== "voice" ? `<button class="hear" data-hear="${m.id}">🔊</button>` : ""}<span>${timeLabel(m.created_at)}</span></div>
    </div>`;
}
function renderMessages() {
  const box = $("#messages");
  box.innerHTML = messages.length
    ? messages.map(messageHtml).join("")
    : `<div class="empty art"><img src="img/paati.webp" alt="" width="700" height="713" /><p>Say hello to ${esc(activeChat.other.name)}. They'll read it in ${esc(LANGS[activeChat.other.language])}. Double-tap or hold a message to react.</p></div>`;
  box.scrollTop = box.scrollHeight;
  window.scrollTo({ top: document.body.scrollHeight });
}

const audioCache = new Map();
$("#messages").addEventListener("click", async (e) => {
  const b = e.target.closest("[data-hear]");
  if (!b) return;
  const m = messages.find((x) => String(x.id) === b.dataset.hear);
  if (!m) return;
  const mine = m.sender_id === me.id;
  // You hear it in your language: their words translated, or your own words as you said them.
  const text = mine ? m.body : m.translated_lang === me.language && m.translated ? m.translated : m.body;
  const lang = mine ? m.body_lang : m.translated_lang === me.language && m.translated ? m.translated_lang : m.body_lang;
  const gender = mine ? me.gender : activeChat.other.gender;
  const key = `${m.id}:${lang}`;
  b.classList.add("playing");
  try {
    if (!audioCache.has(key)) {
      const res = await api("speak", { text, to: lang, voice: VOICE[gender], skipTranslate: true });
      audioCache.set(key, audioUrl(res.audio, res.codec));
    }
    play(audioCache.get(key), () => b.classList.remove("playing"));
  } catch (err) {
    b.classList.remove("playing");
    toast(err.message, true);
  }
});

async function sendMessage(text, kind) {
  const o = activeChat.other;
  let translated = text;
  if (o.language !== me.language) {
    const res = await api("translate", { text, from: me.language, to: o.language, gender: me.gender });
    translated = res.translation;
  }
  const { error } = await sb.from("messages").insert({
    conversation_id: activeChat.id,
    sender_id: me.id,
    kind,
    body: text,
    body_lang: me.language,
    translated,
    translated_lang: o.language,
  });
  if (error) throw error;
}
let sending = false;
$("#composer").addEventListener("submit", async (e) => {
  e.preventDefault();
  const input = $("#composer-input");
  const text = input.value.trim();
  if (!text || sending) return;
  sending = true;
  $("#send-btn").disabled = true;
  try {
    await sendMessage(text, "text");
    input.value = "";
  } catch (err) {
    toast(err.message, true);
  } finally {
    sending = false;
    $("#send-btn").disabled = false;
    input.focus();
  }
});

let recorder = null;
$("#mic-btn").addEventListener("click", async () => {
  const btn = $("#mic-btn");
  if (recorder) {
    const r = recorder;
    recorder = null;
    btn.classList.remove("recording");
    btn.disabled = true;
    try {
      const wav = await r.stop();
      const { transcript } = await api("transcribe", { audio: await blobToBase64(wav), language: me.language });
      if (!transcript.trim()) toast("Didn't catch that. Try again a little closer.");
      else await sendMessage(transcript.trim(), "voice");
    } catch (err) {
      toast(err.message, true);
    } finally {
      btn.disabled = false;
    }
    return;
  }
  try {
    recorder = await recordWav({ maxSeconds: 28, onAutoStop: () => btn.click() });
    btn.classList.add("recording");
    toast("Recording… tap again to send");
  } catch (err) {
    toast("Microphone not available: " + err.message, true);
  }
});

// ---------- real time ----------
function subscribe() {
  if (channel) sb.removeChannel(channel);
  channel = sb
    .channel("paalam-messages")
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, async (payload) => {
      const m = payload.new;
      if (activeChat && m.conversation_id === activeChat.id && !messages.some((x) => x.id === m.id)) {
        messages.push(m);
        freshId = m.id;
        renderMessages();
        const c = chats.find((x) => x.id === m.conversation_id);
        if (c) c.last = m;
      } else {
        await loadChats();
        if ($("#view-chats").classList.contains("active")) renderChats();
        if (m.sender_id !== me.id) {
          const c = chats.find((x) => x.id === m.conversation_id);
          toast(`New message from ${c?.other?.name || "family"}`);
        }
      }
    })
    .on("postgres_changes", { event: "*", schema: "public", table: "reactions" }, async () => {
      if (!activeChat || !$("#view-chat").classList.contains("active")) return;
      await loadReactions();
      renderMessages();
    })
    .subscribe();
}

// ---------- reactions ----------
let pickFor = null;
function openPicker(bubble) {
  if (!reactionsOn) return toast("Reactions aren't switched on yet");
  pickFor = Number(bubble.dataset.id);
  const r = bubble.getBoundingClientRect();
  const picker = $("#react-picker");
  picker.classList.remove("hidden");
  const w = picker.offsetWidth;
  picker.style.top = `${Math.max(8, r.top + window.scrollY - 52)}px`;
  picker.style.left = `${Math.min(window.innerWidth - w - 8, Math.max(8, r.left + r.width / 2 - w / 2))}px`;
}
function closePicker() {
  $("#react-picker").classList.add("hidden");
  pickFor = null;
}
$("#messages").addEventListener("dblclick", (e) => {
  const b = e.target.closest(".bubble");
  if (b && !e.target.closest("button")) openPicker(b);
});
let pressTimer = null;
$("#messages").addEventListener("touchstart", (e) => {
  const b = e.target.closest(".bubble");
  if (!b || e.target.closest("button")) return;
  pressTimer = setTimeout(() => openPicker(b), 450);
}, { passive: true });
["touchend", "touchmove", "touchcancel"].forEach((ev) => $("#messages").addEventListener(ev, () => clearTimeout(pressTimer), { passive: true }));
document.addEventListener("click", (e) => {
  if (!e.target.closest("#react-picker") && !e.target.closest(".bubble")) closePicker();
});
$("#react-picker").addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-emoji]");
  if (!btn || pickFor === null) return;
  const id = pickFor;
  const emoji = btn.dataset.emoji;
  closePicker();
  const already = (reactions.get(id) || []).find((r) => r.user_id === me.id);
  const { error } =
    already && already.emoji === emoji
      ? await sb.from("reactions").delete().eq("message_id", id).eq("user_id", me.id)
      : await sb.from("reactions").upsert({ message_id: id, user_id: me.id, emoji });
  if (error) return toast(error.message, true);
  await loadReactions();
  renderMessages();
});

// ---------- before you call ----------
let starters = [];
async function loadMemories() {
  const { data } = await sb.from("memories").select("*").eq("conversation_id", activeChat.id).order("created_at");
  return data || [];
}
async function renderMemories() {
  const mem = await loadMemories();
  $("#memory-list").innerHTML = mem.length
    ? mem.map((x) => `<li><span>${esc(x.text)}</span></li>`).join("")
    : `<li class="muted">Nothing yet. Tap Remember this chat after you talk.</li>`;
  return mem;
}
$("#open-ideas").addEventListener("click", async () => {
  const o = activeChat.other;
  $("#prep-avatar").textContent = initial(o.name);
  $("#prep-title").textContent = `Before you call ${o.name}`;
  const last = messages[messages.length - 1];
  $("#prep-sub").textContent = `${last ? `Last message ${timeLabel(last.created_at)}` : "No messages yet"} · they speak ${LANGS[o.language]}`;
  $("#starters").innerHTML = "";
  show("prep");
  await renderMemories();
});
$("#save-memories").addEventListener("click", async () => {
  const btn = $("#save-memories");
  const theirs = messages.filter((m) => m.sender_id !== me.id);
  if (!theirs.length) return toast(`Nothing from ${activeChat.other.name} to remember yet`);
  btn.disabled = true;
  btn.textContent = "Reading the chat…";
  try {
    const turns = messages.slice(-40).map((m) =>
      m.sender_id === me.id
        ? { who: "me", english: m.body }
        : { who: "them", english: m.translated_lang === me.language && m.translated ? m.translated : m.body }
    );
    const res = await api("remember", { member: { name: activeChat.other.name, relation: "family" }, turns });
    const rows = [...res.memories, ...res.followups.map((f) => `To do: ${f}`)].map((text) => ({ conversation_id: activeChat.id, owner_id: me.id, text }));
    if (rows.length) {
      const { error } = await sb.from("memories").insert(rows);
      if (error) throw error;
    }
    await renderMemories();
    toast(rows.length ? `Saved ${rows.length} things to remember` : "Nothing new to remember");
  } catch (err) {
    toast(err.message, true);
  } finally {
    btn.disabled = false;
    btn.textContent = "Remember this chat";
  }
});
$("#get-starters").addEventListener("click", async () => {
  const o = activeChat.other;
  const btn = $("#get-starters");
  btn.disabled = true;
  btn.textContent = "Thinking about what to ask…";
  try {
    const mem = await loadMemories();
    const last = messages[messages.length - 1];
    const res = await api("prep", {
      member: { name: o.name, relation: "family", language: o.language, notes: "", memories: mem.map((m) => ({ text: m.text, date: m.created_at.slice(0, 10) })), lastTalked: last?.created_at || null },
      myLanguage: me.language,
    });
    starters = res.starters;
    $("#starters").innerHTML =
      starters
        .map(
          (s, i) => `<div class="starter">
        <div>${esc(s.mine)}</div>
        <div class="theirs">${esc(s.theirs)}</div>
        <div class="row-actions"><button class="btn small" data-say="${i}">🔊 Hear it</button><button class="btn small" data-send="${i}">Send</button></div>
      </div>`
        )
        .join("") + (res.tip ? `<div class="tip">💡 ${esc(res.tip)}</div>` : "");
  } catch (err) {
    toast(err.message, true);
  } finally {
    btn.disabled = false;
    btn.textContent = "Suggest what to talk about";
  }
});
$("#starters").addEventListener("click", async (e) => {
  const say = e.target.closest("[data-say]");
  const send = e.target.closest("[data-send]");
  const o = activeChat.other;
  if (say) {
    const s = starters[Number(say.dataset.say)];
    if (s.url) return play(s.url);
    say.disabled = true;
    try {
      const res = await api("speak", { text: s.theirs, to: o.language, voice: VOICE[me.gender], skipTranslate: true, pace: 0.85 });
      s.url = audioUrl(res.audio, res.codec);
      play(s.url);
    } catch (err) {
      toast(err.message, true);
    } finally {
      say.disabled = false;
    }
  }
  if (send) {
    const s = starters[Number(send.dataset.send)];
    send.disabled = true;
    try {
      await sendMessage(s.mine, "text");
      openChat(activeChat.id);
    } catch (err) {
      toast(err.message, true);
      send.disabled = false;
    }
  }
});

// ---------- start ----------
const { data: initialSession } = await sb.auth.getSession();
if (initialSession.session) enter(initialSession.session.user);
else leave();
