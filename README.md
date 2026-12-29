# Paalam

**Talk to family in their own language.** You speak yours, they hear theirs, out loud, in a natural voice.

*Paalam* means "bridge" in Tamil. Built for the Sarvam Year-End Hackathon, track **Resolution: Call Family More**.

## The problem

Millions of Indian families are split by language. Grandparents speak Tamil, Telugu or Bengali; grandchildren grew up in English or Hindi in another city. Calls get short and awkward, and "how are you, have you eaten" is as far as it goes. The resolution to call family more fails not for lack of time but because the conversation is hard.

## What Paalam does

1. **Accounts.** Sign up with email and password (Google sign-in is wired in and works once it is switched on in Supabase). Each person sets their name, language and voice once.
2. **Private chats.** Start a chat with a family member by their email. Only the two members can read it; Postgres row-level security enforces that.
3. **Real-time messages in two languages.** Type or record a voice note in your language. Mayura translates it into theirs before it is saved, so each side reads the message in their own language with the original under it. New messages arrive live through Supabase Realtime.
4. **Hear any message.** Tap the speaker or the voice-note waveform and Bulbul reads it aloud in your language, in the sender's chosen voice.
5. **Before you call.** "Remember this chat" asks Sarvam 105B to pull out what they told you (the knee is better, the wedding is in March) and saves it privately for you. "Suggest what to talk about" turns those memories into warm starters in both languages, which you can hear spoken slowly or send straight into the chat.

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
sign in       -> Supabase Auth (email + password, Google optional)
send text     -> /api/translate (Mayura) -> insert into messages -> Realtime -> other person
voice note    -> browser mic -> 16 kHz WAV -> /api/transcribe (Saaras v4) -> same as text
hear message  -> /api/speak (Bulbul v3)
before a call -> /api/remember + /api/prep (Sarvam 105B) -> memories table
```

- `public/`: the app (plain HTML, CSS and ES modules, no build step; supabase-js loads from esm.sh).
- `api/`: serverless functions. Every Sarvam route checks the caller's Supabase session, so the API can't be used without signing in, and the Sarvam key never reaches the browser. `api/config` hands the browser the public Supabase URL and publishable key.
- `lib/`: the Sarvam client and the session check.
- `supabase/schema.sql`: tables, row-level security policies, the sign-up trigger and the `start_conversation` function.
- `scripts/dev-server.mjs`: a dependency-free local server for development.

## Run it locally

Needs Node.js 20 or newer. No packages to install.

```bash
git clone <this repo>
cd paalam
export SARVAM_API_KEY=your_key_here   # from the Sarvam dashboard
export SUPABASE_URL=https://your-project.supabase.co
export SUPABASE_ANON_KEY=your_publishable_key
node scripts/dev-server.mjs
# open http://localhost:3000
```

Microphone access needs `localhost` or HTTPS.

## Deploy

Deploys to Vercel as is: static files from `public/` and functions from `api/`. Set `SARVAM_API_KEY`, `SUPABASE_URL` and `SUPABASE_ANON_KEY` as environment variables in the Vercel project. Run `supabase/schema.sql` once in the Supabase SQL editor, and set the Supabase Auth Site URL to the deployed address so confirmation links come back to the app.

## Limits

- Each voice note is capped at about 28 seconds (the Sarvam REST speech-to-text limit is 30 seconds).
- Voice notes are stored as text and voiced on playback, not stored as audio.
- Translation quality follows Mayura; names and very local slang can come out literal.
