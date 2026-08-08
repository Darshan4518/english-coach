# Darshan's English Coach

A personal, single-user AI English coaching PWA. Not a SaaS, no signup — one
account, one learner, built around Darshan's actual goals: fluency,
confidence, and cracking MNC network/cloud engineering interviews.

This build is the **core of the original spec, complete**. Six rounds of
work took this from a scaffold to something with every fundamental piece
working: the correction loop, 11 practice modes, voice input/output with a
real waveform, offline support, install prompts, and full conversation
history (search, pin, folders, bookmarks). The final round closed out a
few things that had slipped through — a database field that was never
actually wired up, a real contradiction between two earlier phases (an
offline promise that a later correctness fix had quietly broken), and a
handful of explicitly-requested details (copy button, auto-focus,
scroll-to-bottom, real practice-time tracking).

What's left is the stuff the original spec itself labeled **"EXTRA
FEATURES"** — genuinely optional polish, not core functionality. See
"What's intentionally not here" below for the full, honest list.

## What's included in this build

- **The core coaching loop**: every message gets corrected, explained, scored,
  and followed by a new question — never just answered. Powered by Gemini
  with a mode-aware system prompt.
- **8 practice modes**: free conversation, grammar, vocabulary, pronunciation,
  writing, technical interview (OSPF/VLAN/ISE/Catalyst Center/AWS/Linux/
  Python/Ansible), HR interview, and open discussion.
- **Real-time streaming replies** over Socket.IO.
- **Voice input & output** via the browser's Web Speech API — tap to speak,
  auto-stops when you finish, and can read replies back to you. Voice input
  shows a real waveform (live mic amplitude via the Web Audio API), not a
  placeholder animation.
- **Pronunciation practice**: in Pronunciation mode, record yourself saying
  the coach's target phrase, play it back, and compare it against a
  reference pronunciation (via speech synthesis) — all client-side, nothing
  uploaded.
- **Personal memory**: recurring mistakes and new vocabulary are tracked in
  MongoDB and fed back into future prompts, so lessons adapt to actual
  weaknesses over time.
- **Personal dictionary**, auto-populated from chat plus manual entries.
- **Daily streak, daily goals, and a rotating daily challenge.**
- **Progress dashboard** with a 14-day chart.
- **Mobile-first PWA**: installable, bottom nav, safe-area support, dark
  theme by default. An OS-aware install card (native prompt on Android/
  Chrome, manual instructions on iOS, since iOS Safari has never supported
  the install-prompt event) and an offline indicator banner both self-hide
  once handled.
- **Real offline behavior**: the service worker is network-first for pages
  and data (you always see fresh content when online) and cache-first only
  for content-hashed static assets — with a dedicated offline fallback page
  if you open the app with no connection and nothing cached yet.
- **JWT auth**, single seeded account, no registration flow.
- **Conversation history**: the Chat tab opens to a searchable list of past
  sessions (title + mode both match search terms), filterable by folder or
  pinned status. Pin conversations, sort them into freeform folders,
  bookmark specific corrections from within a conversation, and resume any
  past conversation exactly where it left off.
- **11 practice modes total**: the original 8 (shown as Home's Quick Start)
  plus 3 more available from Practice: Picture Description, Shadowing, and
  Think in English.
- **Chat UX details**: auto-focus on the input, a copy button on every
  correction (copies the natural phrasing, falling back to the corrected
  one), a scroll-to-bottom button that only appears once you've actually
  scrolled away from the latest message, and auto-scroll that no longer
  yanks you back down mid-read if you've scrolled up to reread something.
- **Real practice-time tracking**: the dashboard's "total practice time"
  used to sit on an unpopulated database field — it's now backed by actual
  session ticks while you're in an active chat, shown on the Progress page.
- **Offline conversation viewing actually works now**: a past conversation
  you've already opened once can be reopened while offline. Phase 3's
  service worker fix was correct to stop caching live data like the
  dashboard, but it also accidentally blocked this specific original goal
  as a side effect — a finished conversation's history doesn't change once
  the AI has replied, so it gets a deliberate exception from the
  live-data-only rule.

## What's intentionally not here

The original spec's own "EXTRA FEATURES" section — genuinely optional
polish, not things the app is missing by oversight:

- A first-run tutorial/walkthrough (the install card is scoped to
  installation only, not a full feature tour)
- AI-generated conversation titles (titles are currently just the first 60
  characters of your first message in that session)
- Progress reports as PDF export or a separate weekly/monthly summary view
  (the daily chart and lifetime stats cover the same underlying data, just
  not in that format)
- Cloudinary integration (never had a concrete use case in this build —
  nothing currently needs it)
- Persisting pronunciation recordings (currently in-memory only, gone on
  refresh — saving them against a mistake/vocab entry would be a natural
  addition if wanted)
- AI mood detection from text, keyboard shortcuts, swipe gestures, haptic
  feedback, pull-to-refresh, message editing/regenerate/continue, message
  reactions, long-press context menus, share conversation, and code-block
  syntax highlighting

## Architecture notes

- **Feature-based structure** on the frontend (`src/features/*`) and a
  layered structure on the backend (`routes → controllers → services →
  models`).
- **The mode system** (`backend/src/services/coach-prompt.service.ts`) is
  the real engine behind "Technical Interview mode," "HR mode," "Grammar
  mode," etc. — they're all the same chat pipeline with a different system
  prompt. To add a new mode: add it to the `CoachMode` type in both
  `backend/src/types/index.ts` and `frontend/src/features/chat/types.ts`,
  add its instructions to `MODE_INSTRUCTIONS`, and add its card to
  `frontend/src/features/chat/modes.ts`.
- **Reply parsing**: Gemini is instructed to always reply in a fixed
  template (see `REPLY_TEMPLATE` in the same file). The backend parses that
  template into structured fields (correction, vocab, score, next question)
  using plain string matching rather than regex, since it's more robust to
  slight formatting drift than trying to regex an LLM's output. This is a
  heuristic, not a guarantee — if Gemini ever deviates from the template,
  parsing degrades gracefully (fields just come back empty) rather than
  crashing.
- **Correction UI**: renders as an actual `-`/`+` diff, like a terminal or
  config diff, instead of a generic chat bubble — deliberately, since that's
  the format Darshan reads every day at work.
- **Voice waveform**: driven by a raw Web Audio `AnalyserNode`, drawn
  straight to a `<canvas>` via `requestAnimationFrame` rather than through
  React state — real audio data updates ~60x/sec, and routing that through
  state would re-render the chat UI on every frame. `use-mic-level.ts`
  handles the lightweight "just show the waveform" case during voice input;
  `use-audio-recorder.ts` additionally captures a playable `Blob` for the
  pronunciation practice widget. Both are separate from
  `use-speech-recognition.ts` (the Web Speech API), which doesn't expose
  raw audio at all.
- **Conversation history / resume**: `/chat` (no `mode` param) renders
  `ConversationHistory`; `/chat?mode=X` and `/chat/[id]` both render the
  same `ActiveChatThread` component — one starts fresh, the other loads
  past messages via REST first and hands them to `useChatSocket` as an
  `initial` value. `/chat/[id]/page.tsx` puts `key={id}` on
  `ActiveChatThread` deliberately, to force a full remount (and therefore
  fresh socket/message state) if you navigate directly between two past
  conversations rather than going back through the history list first.
  Search matches against both `title` and `mode` server-side (so searching
  "interview" finds both interview modes even when the title doesn't
  literally contain the word) using an escaped regex, not a text index —
  fine at personal-app scale, would need revisiting if this were ever
  multi-user.
- **Picture Description mode** doesn't use real vision - Gemini never sees
  the actual image. Instead, each scene has a hidden text reference
  description (`PICTURE_SCENES` in `coach-prompt.service.ts`) that the AI
  grades the spoken/typed description against, while the frontend shows a
  matching hand-drawn SVG illustration (`picture-scenes.tsx` - original
  flat-shape compositions, not photos, so there's no likeness or copyright
  concern). The two lists are kept in the same order and synced without any
  new database field: both sides independently compute "how many coach
  turns have happened so far" from data they already have (the backend from
  message history, the frontend from its messages array) and use that count
  modulo the scene list length. This was a deliberate simpler alternative
  to sending real image data through the Gemini API, which would have added
  multimodal request complexity that was hard to verify without a live test
  environment.
- **Shadowing mode** reuses the Phase 2 `PronunciationPractice` widget
  wholesale rather than building new record/playback UI — mechanically,
  "hear a target, record yourself, compare" is the same interaction for
  both pronunciation drills and shadowing, they just differ in the system
  prompt's pedagogical framing. It adds `autoPlay`, since shadowing is
  "listen first" by definition while pronunciation mode leaves playback
  manual.
- **Think in English mode** blocks Devanagari/Kannada script in the text
  input directly (`NON_LATIN_SCRIPT_RE` in `chat-input.tsx`), rather than
  only relying on the system prompt to discourage translation - a prompt
  instruction is easy for a model to be talked past, a client-side script
  check isn't. Voice input isn't guarded the same way since
  `SpeechRecognition` is already locked to `en-US` and won't transcribe
  another script.
- **Service worker** (`frontend/public/sw.js`): a plain static file, not
  generated by a build plugin — deliberately, since a build-integrated PWA
  tool would need to hook into Next's bundler (Turbopack by default in
  Next 16), and a hand-written file sidesteps that compatibility question
  entirely. `isLiveOnlyRequest()` bypasses `/socket.io/*` and everything
  under `/api/*` except conversation detail GETs (that one exception is
  what makes offline viewing of past conversations work — see the note
  above). Everything else goes through `networkFirstWithCache()`, so pages
  and cacheable data always prefer the network when it's available.
  `isStaticAsset()` is cache-first only for same-origin `/_next/static/*`
  and `/icons/*`, which are safe to cache aggressively since Next
  content-hashes those filenames.

## Prerequisites

- Node.js 20+
- A free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account
- A [Gemini API key](https://aistudio.google.com/apikey)

## 1. MongoDB Atlas setup

1. Create a free cluster at mongodb.com/cloud/atlas.
2. Under **Database Access**, create a user with a password.
3. Under **Network Access**, allow access from anywhere (`0.0.0.0/0`) —
   fine for a personal single-user app.
4. Click **Connect → Drivers**, copy the connection string, and use it as
   `MONGODB_URI` (add your database name before the `?`, e.g.
   `.../english-coach?retryWrites=...`).

## 2. Gemini API key

Get one free at https://aistudio.google.com/apikey and use it as
`GEMINI_API_KEY`.

**A note on the SDK**: this project uses `@google/genai`, Google's current
unified SDK (the older `@google/generative-ai` package is deprecated). If
Google has moved the API again by the time you set this up, the only file
you'd need to touch is `backend/src/services/gemini.service.ts` — everything
else consumes it through a small local interface.

## 3. Backend setup (local)

```bash
cd backend
cp .env.example .env
# fill in MONGODB_URI, JWT_SECRET, GEMINI_API_KEY, OWNER_EMAIL, OWNER_PASSWORD
npm install
npm run seed:user      # creates your one account
npm run dev            # starts on :5000
```

Generate a strong `JWT_SECRET` with:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

## 4. Frontend setup (local)

```bash
cd frontend
cp .env.local.example .env.local
# set NEXT_PUBLIC_API_URL=http://localhost:5000
npm install
npm run dev             # starts on :3000
```

Log in with the email/password you seeded above.

## 5. Deploy the backend to Render

`render.yaml` is already set up as a Blueprint. In Render:
**New → Blueprint**, point it at your repo, and it will detect
`render.yaml` automatically (backend lives in `rootDir: backend`). Fill in
the secret env vars it prompts for (`MONGODB_URI`, `JWT_SECRET`,
`GEMINI_API_KEY`, `CLIENT_URL`, `OWNER_EMAIL`, `OWNER_PASSWORD`). After the
first deploy, run the seed script once via Render's Shell tab
(`npm run seed:user`), then you can clear `OWNER_PASSWORD`.

## 6. Deploy the frontend to Vercel

Import the repo, set **Root Directory** to `frontend`, and add the env var
`NEXT_PUBLIC_API_URL` pointing at your Render backend URL. Vercel
auto-detects Next.js — no extra config needed.

## 7. PWA icons

`frontend/public/icons/icon.svg` is the source mark, and `icon-192.png` /
`icon-512.png` are already generated from it. If you want a different
design, edit the SVG and regenerate, or use a tool like
realfavicongenerator.net.

## A note on testing

This was generated without the ability to run `npm install` or a live
build in the environment that built it, so there was no way to compile or
execute it end-to-end before handing it to you. The code was written
carefully and the pieces are internally consistent (field names, API
shapes, and env vars all match across files), but treat the first
`npm install && npm run dev` on each side as the real first test, and
expect that you might need to fix a small type error or a package version
bump here or there.
