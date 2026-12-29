# Paalam

**Talk to family in their own language.** You speak yours, they hear theirs, out loud, in a natural voice.

*Paalam* means "bridge" in Tamil. Built for the Sarvam Year-End Hackathon, track **Resolution: Call Family More**.

## The problem

Millions of Indian families are split by language. Grandparents speak Tamil, Telugu or Bengali; grandchildren grew up in English or Hindi in another city. Calls get short and awkward, and "how are you, have you eaten" is as far as it goes. The resolution to call family more fails not for lack of time but because the conversation is hard.

## What Paalam does

1. **Live voice bridge.** Put the phone on speaker between you (or on a call). Tap your side and speak. Paalam hears you with Saaras, translates in an everyday spoken style with Mayura, and says it aloud in their language with Bulbul. They tap their side and answer; you hear it in yours. Every turn shows both the original and the translation, and can be replayed.
2. **It remembers.** When you end the call, Sarvam 105B pulls out what they told you (the knee is better, the cousin's wedding is in March, send Pongal photos) and saves it as memories and follow-ups for that person.
3. **Call prep.** Before the next call, Paalam suggests four warm, specific conversation starters that follow up on those memories, in your language and theirs. Tap one to hear it spoken slowly in their language so you can say it yourself.
4. **Voice postcards.** Can't call right now? Type or record a message and get an MP3 voice note in their language, ready to download or share to WhatsApp.
5. **Call nudges.** Set how often you want to talk to each person. The home screen shows who is due a call.

## Sarvam products used

| Step | Sarvam API | Model |
|---|---|---|
| Hear each speaker | Speech to Text (`/speech-to-text`, mode `transcribe`) | `saaras:v4` |
| Translate the way people talk | Translate (`/translate`, mode `modern-colloquial`) | `mayura:v1` |
| Speak in their language | Text to Speech (`/text-to-speech`) | `bulbul:v3` (speakers `shubh`, `ishita`) |
| Remember the call, prep the next one | Chat Completions (`/v2/chat/completions`) | `sarvam-105b-conversations` |

Languages: English, Hindi, Tamil, Telugu, Kannada, Malayalam, Bengali, Marathi, Gujarati, Punjabi and Odia.

## How it works

```
browser mic -> 16 kHz mono WAV -> /api/bridge -> Saaras v4 -> Mayura -> Bulbul v3 -> plays aloud
end call    -> /api/remember -> Sarvam 105B -> memories + follow-ups (saved per person)
prep        -> /api/prep     -> Sarvam 105B -> starters in both languages -> /api/speak -> Bulbul v3
postcard    -> /api/speak or /api/bridge (mp3) -> download / share
```

- `public/`: the app (`main.js`, `recorder.js`, `index.html`, `styles.css`) (plain HTML, CSS and ES modules, no build step). Recording is converted to 16 kHz mono WAV in the browser (`public/recorder.js`).
- `api/`: four serverless functions (`bridge`, `speak`, `prep`, `remember`). They call Sarvam from the server, so the API key never reaches the browser.
- `lib/sarvam.js`: the small Sarvam client the functions share.
- `scripts/dev-server.mjs`: a dependency-free local server that serves `public/` and the same functions.
- People, memories and settings live in the browser's localStorage. Nothing is stored on a server.

## Run it locally

Needs Node.js 20 or newer. No packages to install.

```bash
git clone <this repo>
cd paalam
export SARVAM_API_KEY=your_key_here   # from the Sarvam dashboard
node scripts/dev-server.mjs
# open http://localhost:3000
```

Microphone access needs `localhost` or HTTPS.

## Deploy

Deploys to Vercel as is: static files from `public/` and functions from `api/`. Set `SARVAM_API_KEY` as an environment variable in the Vercel project.

If the server has no key, a user can paste their own key in Settings; it stays in that browser's localStorage and is sent only to this app's own API routes.

## Limits

- Each spoken turn is capped at about 28 seconds (the Sarvam REST speech-to-text limit is 30 seconds).
- It is turn by turn, not simultaneous interpretation.
- Translation quality follows Mayura; names and very local slang can come out literal.
