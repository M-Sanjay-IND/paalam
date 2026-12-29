// Paalam front end. Plain ES modules, no build step.
import { recordWav } from "./recorder.js";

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
// Bulbul v3 speakers used for each voice choice.
const VOICE = { Male: "shubh", Female: "ishita" };
const STORE = "paalam.v1";
const DAY = 86400000;

// ---------- state ----------
function defaultState() {
  return {
    me: { myName: "", myLanguage: "en-IN", myGender: "Male", apiKey: "" },
    members: [
      {
        id: crypto.randomUUID(),
        name: "Paati",
        relation: "Grandmother",
        language: "ta-IN",
        gender: "Female",
        cadence: 3,
        notes: "Lives in Madurai. Loves cooking and temple festivals. Had knee pain this winter.",
        lastTalked: new Date(Date.now() - 5 * DAY).toISOString(),
        memories: [],
        calls: [],
      },
    ],
  };
}
let state = load();
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(STORE));
    if (s && s.me && Array.isArray(s.members)) return s;
  } catch {}
  return defaultState();
}
function save() {
  localStorage.setItem(STORE, JSON.stringify(state));
}
const byId = (id) => state.members.find((m) => m.id === id);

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
async function api(path, body) {
  const headers = { "Content-Type": "application/json" };
  if (state.me.apiKey) headers["x-sarvam-key"] = state.me.apiKey;
  const res = await fetch(`/api/${path}`, { method: "POST", headers, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({ error: `Server error ${res.status}` }));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}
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
function play(url) {
  if (!url) return;
  player.pause();
  player.src = url;
  player.play().catch(() => toast("Tap replay to hear it"));
}
function daysSince(iso) {
  return iso ? Math.floor((Date.now() - new Date(iso).getTime()) / DAY) : null;
}
function ago(iso) {
  const d = daysSince(iso);
  if (d === null) return "Not talked yet";
  if (d === 0) return "Talked today";
  if (d === 1) return "Talked yesterday";
  return `Talked ${d} days ago`;
}
const isDue = (m) => daysSince(m.lastTalked) === null || daysSince(m.lastTalked) >= Number(m.cadence || 3);
const blobToBase64 = (blob) =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1]);
    r.onerror = reject;
    r.readAsDataURL(blob);
  });

// ---------- routing ----------
let activeId = null;
function go(view, id) {
  if (id) activeId = id;
  document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === `view-${view}`));
  window.scrollTo({ top: 0 });
  if (view === "home") renderHome();
  if (view === "talk") openTalk();
  if (view === "prep") openPrep();
  if (view === "postcard") openPostcard();
  if (view === "settings") openSettings();
}
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-go]");
  if (el) go(el.dataset.go, el.dataset.id);
});

document.querySelectorAll(".lang-select").forEach((sel) => {
  sel.innerHTML = Object.entries(LANGS).map(([c, n]) => `<option value="${c}">${n}</option>`).join("");
});

// ---------- home ----------
function renderHome() {
  const list = $("#member-list");
  if (!state.members.length) {
    list.innerHTML = `<div class="empty">Add a grandparent, parent or friend you want to talk to more.</div>`;
  } else {
    const sorted = [...state.members].sort((a, b) => (daysSince(b.lastTalked) ?? 999) - (daysSince(a.lastTalked) ?? 999));
    list.innerHTML = sorted
      .map(
        (m) => `
      <article class="member">
        <div class="avatar">${esc(m.name[0] || "?")}</div>
        <div>
          <div class="name">${esc(m.name)} <span class="badge">${esc(LANGS[m.language])}</span>
            ${isDue(m) ? `<span class="badge due">Call due</span>` : ""}
            <button class="edit" data-edit="${m.id}">Edit</button></div>
          <div class="meta">${esc(m.relation || "Family")} · ${ago(m.lastTalked)} · ${m.memories.length} memories</div>
          <div class="actions">
            <button class="btn primary small" data-go="talk" data-id="${m.id}">Talk</button>
            <button class="btn small" data-go="prep" data-id="${m.id}">Prep call</button>
            <button class="btn small" data-go="postcard" data-id="${m.id}">Voice note</button>
          </div>
        </div>
      </article>`
      )
      .join("");
  }
  const due = state.members.filter(isDue);
  const banner = $("#due-banner");
  if (due.length) {
    banner.textContent =
      due.length === 1
        ? `${due[0].name} is due a call. ${ago(due[0].lastTalked)}.`
        : `${due.length} people are due a call: ${due.map((m) => m.name).join(", ")}.`;
    banner.classList.remove("hidden");
  } else banner.classList.add("hidden");
}
$("#member-list").addEventListener("click", (e) => {
  const b = e.target.closest("[data-edit]");
  if (b) openMemberDialog(b.dataset.edit);
});

// ---------- member dialog ----------
const dialog = $("#member-dialog");
let editingId = null;
function openMemberDialog(id) {
  editingId = id || null;
  const f = $("#member-form");
  f.reset();
  $("#member-dialog-title").textContent = id ? "Edit" : "Add someone";
  $("#delete-member").classList.toggle("hidden", !id);
  if (id) {
    const m = byId(id);
    for (const k of ["name", "relation", "language", "gender", "cadence", "notes"]) f.elements[k].value = m[k] ?? "";
  } else f.elements.language.value = "ta-IN";
  dialog.showModal();
}
$("#add-member").addEventListener("click", () => openMemberDialog());
dialog.addEventListener("close", () => {
  if (dialog.returnValue !== "save") return;
  const f = $("#member-form");
  const data = Object.fromEntries(new FormData(f).entries());
  data.cadence = Number(data.cadence);
  if (editingId) Object.assign(byId(editingId), data);
  else state.members.push({ id: crypto.randomUUID(), ...data, lastTalked: null, memories: [], calls: [] });
  save();
  renderHome();
});
$("#delete-member").addEventListener("click", () => {
  if (!editingId || !confirm("Remove this person and their memories?")) return;
  state.members = state.members.filter((m) => m.id !== editingId);
  save();
  dialog.close("cancel");
  renderHome();
});

// ---------- talk (live bridge) ----------
let turns = [];
let busy = false;
let recorder = null;

function openTalk() {
  const m = byId(activeId);
  if (!m) return go("home");
  turns = [];
  $("#talk-title").textContent = `Talking with ${m.name}`;
  $("#talk-langs").textContent = `You speak ${LANGS[state.me.myLanguage]} · ${m.name} hears ${LANGS[m.language]}`;
  $("#mic-them .who").textContent = m.name;
  $("#mic-them small").textContent = `speaks ${LANGS[m.language]}`;
  $("#mic-me small").textContent = `speak ${LANGS[state.me.myLanguage]}`;
  $("#type-who").options[1].textContent = m.name;
  $("#type-who").value = "me";
  $("#call-summary").classList.add("hidden");
  $("#end-call").disabled = false;
  renderConversation();
}
function renderConversation() {
  const box = $("#conversation");
  if (!turns.length) {
    box.innerHTML = `<div class="empty">Tap a side and start talking.</div>`;
    return;
  }
  box.innerHTML = turns
    .map(
      (t, i) => `<div class="bubble ${t.who}">
        <div class="orig">${esc(t.original)}</div>
        <div class="trans">${esc(t.translated)}</div>
        ${t.url ? `<button class="play" data-play="${i}">▶ replay</button>` : ""}
      </div>`
    )
    .join("");
  box.scrollTop = box.scrollHeight;
}
$("#conversation").addEventListener("click", (e) => {
  const b = e.target.closest("[data-play]");
  if (b) play(turns[Number(b.dataset.play)].url);
});

function setStage(step) {
  const stage = $("#stage");
  const order = ["hear", "translate", "speak"];
  if (!step) return stage.classList.add("hidden");
  stage.classList.remove("hidden");
  const idx = order.indexOf(step);
  stage.querySelectorAll("span").forEach((s, i) => {
    s.classList.toggle("on", i === idx);
    s.classList.toggle("done", i < idx);
  });
}
function setMicsDisabled(on) {
  $("#mic-me").disabled = on && !$("#mic-me").classList.contains("recording");
  $("#mic-them").disabled = on && !$("#mic-them").classList.contains("recording");
}

async function toggleMic(who) {
  const m = byId(activeId);
  const btn = who === "me" ? $("#mic-me") : $("#mic-them");
  if (recorder) {
    if (recorder.who !== who) return;
    const r = recorder;
    recorder = null;
    btn.classList.remove("recording");
    const wav = await r.stop();
    return sendTurn(who, wav);
  }
  if (busy) return;
  try {
    const r = await recordWav({ maxSeconds: 28, onAutoStop: () => toggleMic(who) });
    r.who = who;
    recorder = r;
    btn.classList.add("recording");
    setMicsDisabled(true);
  } catch (err) {
    toast("Microphone not available: " + err.message, true);
  }
}
$("#mic-me").addEventListener("click", () => toggleMic("me"));
$("#mic-them").addEventListener("click", () => toggleMic("them"));

function langsFor(who) {
  const m = byId(activeId);
  return who === "me"
    ? { from: state.me.myLanguage, to: m.language, fromGender: state.me.myGender, toVoice: VOICE[state.me.myGender] }
    : { from: m.language, to: state.me.myLanguage, fromGender: m.gender, toVoice: VOICE[m.gender] };
}

async function sendTurn(who, wavBlob) {
  busy = true;
  setMicsDisabled(true);
  setStage("hear");
  const t1 = setTimeout(() => setStage("translate"), 1400);
  const t2 = setTimeout(() => setStage("speak"), 2600);
  try {
    const audio = await blobToBase64(wavBlob);
    const res = await api("bridge", { audio, ...langsFor(who) });
    if (!res.transcript) {
      toast("Didn't catch that. Try again a little closer.");
    } else {
      const url = res.audio ? audioUrl(res.audio, res.codec) : null;
      turns.push({ who, original: res.transcript, translated: res.translation, url, mine: who === "me" ? res.transcript : res.translation });
      renderConversation();
      play(url);
    }
  } catch (err) {
    toast(err.message, true);
  } finally {
    clearTimeout(t1);
    clearTimeout(t2);
    setStage(null);
    busy = false;
    setMicsDisabled(false);
  }
}

$("#type-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = $("#type-input").value.trim();
  if (!text || busy) return;
  const who = $("#type-who").value;
  const l = langsFor(who);
  busy = true;
  setMicsDisabled(true);
  setStage("translate");
  try {
    const res = await api("speak", { text, from: l.from, to: l.to, voice: l.toVoice, gender: l.fromGender });
    const url = audioUrl(res.audio, res.codec);
    turns.push({ who, original: text, translated: res.translation, url, mine: who === "me" ? text : res.translation });
    $("#type-input").value = "";
    renderConversation();
    play(url);
  } catch (err) {
    toast(err.message, true);
  } finally {
    setStage(null);
    busy = false;
    setMicsDisabled(false);
  }
});

$("#end-call").addEventListener("click", async () => {
  const m = byId(activeId);
  if (recorder) return toast("Stop the recording first");
  m.lastTalked = new Date().toISOString();
  m.calls.push({ date: m.lastTalked, turns: turns.length });
  save();
  if (!turns.some((t) => t.who === "them")) {
    toast(`Saved. ${m.name}'s call is logged for today.`);
    return go("home");
  }
  const btn = $("#end-call");
  btn.disabled = true;
  btn.textContent = "Remembering what they said…";
  try {
    const res = await api("remember", {
      member: { name: m.name, relation: m.relation },
      turns: turns.map((t) => ({ who: t.who, english: t.mine })),
    });
    const date = new Date().toISOString().slice(0, 10);
    res.memories.forEach((text) => m.memories.push({ text, date }));
    res.followups.forEach((text) => m.memories.push({ text: `To do: ${text}`, date }));
    save();
    const box = $("#call-summary");
    box.innerHTML = `<h3>Saved from your call${res.mood ? ` · ${esc(m.name)} seemed ${esc(res.mood)}` : ""}</h3>
      ${res.memories.length ? `<ul class="memory-list">${res.memories.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : `<p class="muted">Nothing new to remember this time.</p>`}
      ${res.followups.length ? `<h3 style="margin-top:12px">Follow up</h3><ul class="memory-list">${res.followups.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
      <div class="row"><button class="btn primary" data-go="home">Done</button></div>`;
    box.classList.remove("hidden");
  } catch (err) {
    toast(err.message, true);
  } finally {
    btn.disabled = false;
    btn.textContent = "End call and remember";
  }
});

// ---------- prep ----------
function openPrep() {
  const m = byId(activeId);
  if (!m) return go("home");
  $("#prep-title").textContent = `Before you call ${m.name}`;
  $("#prep-sub").textContent = `${ago(m.lastTalked)} · they speak ${LANGS[m.language]}`;
  $("#starters").innerHTML = "";
  $("#start-from-prep").classList.add("hidden");
  renderMemories();
}
function renderMemories() {
  const m = byId(activeId);
  $("#memory-list").innerHTML = m.memories.length
    ? m.memories.map((x, i) => `<li><span>${esc(x.text)}</span><span><small>${esc(x.date || "")}</small> <button data-forget="${i}" aria-label="Forget">✕</button></span></li>`).join("")
    : `<li class="muted">Nothing yet. After a call, Paalam saves what they told you here.</li>`;
}
$("#memory-list").addEventListener("click", (e) => {
  const b = e.target.closest("[data-forget]");
  if (!b) return;
  byId(activeId).memories.splice(Number(b.dataset.forget), 1);
  save();
  renderMemories();
});
$("#memory-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const v = $("#memory-input").value.trim();
  if (!v) return;
  byId(activeId).memories.push({ text: v, date: new Date().toISOString().slice(0, 10) });
  $("#memory-input").value = "";
  save();
  renderMemories();
});

let starters = [];
$("#get-starters").addEventListener("click", async () => {
  const m = byId(activeId);
  const btn = $("#get-starters");
  btn.disabled = true;
  btn.textContent = "Thinking about what to ask…";
  try {
    const res = await api("prep", { member: m, myLanguage: state.me.myLanguage });
    starters = res.starters;
    $("#starters").innerHTML =
      starters
        .map(
          (s, i) => `<div class="starter">
        <div>${esc(s.mine)}</div>
        <div class="theirs">${esc(s.theirs)}</div>
        ${s.why ? `<div class="why">${esc(s.why)}</div>` : ""}
        <button class="btn small" data-say="${i}">🔊 Hear it in ${esc(LANGS[m.language])}</button>
      </div>`
        )
        .join("") + (res.tip ? `<div class="tip">💡 ${esc(res.tip)}</div>` : "");
    $("#start-from-prep").classList.remove("hidden");
  } catch (err) {
    toast(err.message, true);
  } finally {
    btn.disabled = false;
    btn.textContent = "Suggest what to talk about";
  }
});
$("#starters").addEventListener("click", async (e) => {
  const b = e.target.closest("[data-say]");
  if (!b) return;
  const m = byId(activeId);
  const s = starters[Number(b.dataset.say)];
  if (s.url) return play(s.url);
  b.disabled = true;
  try {
    // Slightly slower so you can repeat it yourself.
    const res = await api("speak", { text: s.theirs, to: m.language, voice: VOICE[state.me.myGender], skipTranslate: true, pace: 0.85 });
    s.url = audioUrl(res.audio, res.codec);
    play(s.url);
  } catch (err) {
    toast(err.message, true);
  } finally {
    b.disabled = false;
  }
});
$("#start-from-prep").addEventListener("click", () => go("talk"));

// ---------- postcard ----------
let pcRecorder = null;
let pcVoiceBlob = null;
function openPostcard() {
  const m = byId(activeId);
  if (!m) return go("home");
  $("#postcard-title").textContent = `Voice note for ${m.name}`;
  $("#postcard-text").value = "";
  $("#postcard-result").classList.add("hidden");
  pcVoiceBlob = null;
}
$("#postcard-record").addEventListener("click", async () => {
  const btn = $("#postcard-record");
  if (pcRecorder) {
    const r = pcRecorder;
    pcRecorder = null;
    pcVoiceBlob = await r.stop();
    btn.textContent = "● Re-record";
    btn.classList.remove("primary");
    $("#postcard-text").placeholder = "Voice message recorded. Tap Make postcard.";
    toast("Recorded. Tap Make postcard.");
    return;
  }
  try {
    pcRecorder = await recordWav({ maxSeconds: 28, onAutoStop: () => btn.click() });
    btn.textContent = "■ Stop";
    btn.classList.add("primary");
  } catch (err) {
    toast("Microphone not available: " + err.message, true);
  }
});
$("#postcard-make").addEventListener("click", async () => {
  const m = byId(activeId);
  const text = $("#postcard-text").value.trim();
  if (!text && !pcVoiceBlob) return toast("Type or record a message first");
  const btn = $("#postcard-make");
  btn.disabled = true;
  btn.textContent = "Making it…";
  try {
    const voice = VOICE[state.me.myGender];
    let res, said;
    if (text) {
      res = await api("speak", { text, from: state.me.myLanguage, to: m.language, voice, gender: state.me.myGender, codec: "mp3" });
      said = text;
    } else {
      res = await api("bridge", { audio: await blobToBase64(pcVoiceBlob), from: state.me.myLanguage, to: m.language, fromGender: state.me.myGender, toVoice: voice, codec: "mp3" });
      said = res.transcript;
      if (!said) throw new Error("Didn't catch that recording. Try again.");
    }
    const url = audioUrl(res.audio, res.codec);
    const fileName = `paalam-${m.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.mp3`;
    const box = $("#postcard-result");
    box.innerHTML = `<h3>For ${esc(m.name)}, in ${esc(LANGS[m.language])}</h3>
      <div class="starter"><div>${esc(said)}</div><div class="theirs">${esc(res.translation)}</div></div>
      <audio controls src="${url}"></audio>
      <div class="row">
        <a class="btn" href="${url}" download="${fileName}">Download</a>
        <button class="btn primary" id="share-postcard">Share</button>
      </div>`;
    box.classList.remove("hidden");
    $("#share-postcard").addEventListener("click", async () => {
      const blob = await fetch(url).then((r) => r.blob());
      const file = new File([blob], fileName, { type: "audio/mpeg" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: `Voice note for ${m.name}` }).catch(() => {});
      } else toast("Sharing isn't supported here. Use Download, then send it on WhatsApp.");
    });
    play(url);
  } catch (err) {
    toast(err.message, true);
  } finally {
    btn.disabled = false;
    btn.textContent = "Make postcard";
  }
});

// ---------- settings ----------
function openSettings() {
  const f = $("#settings-form");
  for (const k of ["myName", "myLanguage", "myGender", "apiKey"]) f.elements[k].value = state.me[k] || "";
}
$("#settings-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target).entries());
  state.me = { ...state.me, ...data };
  save();
  toast("Saved");
  go("home");
});
$("#reset-data").addEventListener("click", () => {
  if (!confirm("Delete all people, memories and settings on this device?")) return;
  state = defaultState();
  save();
  go("home");
});

// ---------- start ----------
if (!state.me.myName) go("settings");
else go("home");
