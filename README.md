# Rythu Mitra (రైతు మిత్ర)

**A multilingual, voice-first agricultural assistant for farmers across South India.**

---

## Quick Start (One-Command Docker Startup)

Judges and reviewers can run Rythu Mitra directly with a single command (no `.env` file, database, or private API keys required):

```bash
docker compose up --build
```

Then open in your browser:

**http://localhost:3000**

To stop the container:

```bash
docker compose down
```

---

## 1. Overview

Rythu Mitra helps farmers ask agricultural questions by voice or text, review and edit what was recognized before submitting, and hear calm conversational guidance in their preferred language.

- **Default Startup Language**: English (`en-IN`) on initial launch.
- **No Required Secrets**: Works out of the box without `.env`, external paid APIs, or database provisioning.
- **Submission Deliverables**: See [`submission/pitch-deck.pdf`](submission/pitch-deck.pdf), [`submission/demo-script.md`](submission/demo-script.md), and [`submission/submission-checklist.md`](submission/submission-checklist.md).

---

## 2. Problem Statement

Small and marginal farmers frequently face barriers with existing digital farming portals:
- Information is scattered across technical websites and dense PDF circulars.
- Reading and typing long queries on mobile keyboards is inconvenient in field conditions.
- Weather crop-loss relief, e-Crop/survey verification, and government subsidy steps are often misunderstood when mixed with pest diagnosis tools.
- Language and regional terminology differ significantly across South Indian states.

---

## 3. Solution

Rythu Mitra provides a **voice-first, multi-turn conversational workflow**:
1. **Speak & Review Safely**: Continuous Web Speech recognition listens across pauses (`en-IN`, `te-IN`, `ta-IN`, `kn-IN`, `ml-IN`) and displays an editable draft requiring explicit farmer confirmation before submission.
2. **Guided One-Question-at-a-Time Flows**: Classifies intent first (`CROP_LOSS_COMPENSATION`, `GOVERNMENT_SCHEMES`, `CROP_DISEASE`, `GENERAL_AGRICULTURE`) and collects context incrementally via voice, text, or clickable option chips.
3. **Separated Spoken vs. Screen Content**: Speaks concise conversational guidance (`voiceText`) while showing step-by-step action checklists and verified government portal links on screen.
4. **Safety Safeguards**: Never fabricates chemical dosages, pesticide brand names, compensation rupee amounts, scheme deadlines, or eligibility guarantees.

---

## 4. Main Features

- **5 Supported Languages**: English, Telugu (`తెలుగు`), Tamil (`தமிழ்`), Kannada (`ಕನ್ನಡ`), Malayalam (`മലയാളം`).
- **Consent-First Location Suggestion**: Optional *"Use my location to suggest my language"* action checks browser Geolocation locally in memory without storing or transmitting exact coordinates, and always asks confirmation before switching from English.
- **Regional Farming Vocabulary Contexts**: Understands regional crop/symptom terms cleanly while keeping language preferences intact.
- **Farmer ID Verification (Prototype Local Storage)**: Unique 5–6 digit Farmer ID with duplicate auto-reassignment, salted PBKDF2-SHA256 hashed security question/answer verification, and 5-attempt lockout throttling.
- **Multi-Tab Experience**: **Speak**, **History** (preserves original language per conversation), and **Notes** (voice-dictated or saved AI guidance).
- **Voice Testing Utility**: Built-in comparison page accessible at `/#/voice-test` (plus a floating dev toggle in `npm run dev`).

---

## 5. Supported Languages & Voice Mapping

| Language | Recognition Locale | Primary Neural TTS Voice | Gender | Neural Fallback Policy |
| :--- | :--- | :--- | :--- | :--- |
| English (India) | `en-IN` | `en-IN-NeerjaExpressiveNeural` | Female | Strict same-language `SpeechSynthesis` |
| Telugu (`తెలుగు`) | `te-IN` | `te-IN-ShrutiNeural` | Female | Strict `te-*` same-gender fallback |
| Tamil (`தமிழ்`) | `ta-IN` | `ta-IN-PallaviNeural` | Female | Strict `ta-*` same-gender fallback |
| Kannada (`ಕನ್ನಡ`) | `kn-IN` | `kn-IN-GaganNeural` | Male | Strict `kn-*` same-gender fallback |
| Malayalam (`മലയാളം`) | `ml-IN` | `ml-IN-MidhunNeural` | Male | Strict `ml-*` same-gender fallback |

---

## 6. Technology Stack

- **Frontend**: React 19, Vite 6, Tailwind CSS v4, `lucide-react`
- **Voice Input**: Browser Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`)
- **Voice Output**:
  - Primary Neural TTS: `msedge-tts` served through `/api/tts` (`server/ttsHandler.js`)
  - Offline/Error Fallback: Browser Web `SpeechSynthesis` API
- **Production Runtime (Docker)**: Node.js 20 Alpine HTTP server (`server/productionServer.js`) serving built `dist/` static assets, SPA fallback routes, `/healthz`, and `/api/tts`
- **Serverless Compatibility (Optional Vercel)**: `api/tts.js` + `vercel.json`
- **Client Persistence**: Browser `localStorage` & per-tab `sessionStorage` + Web Crypto (`PBKDF2-SHA256`)

---

## 7. Architecture Overview

```text
Browser (React SPA)
 ├── Voice Input  ──> Web Speech API (en-IN | te-IN | ta-IN | kn-IN | ml-IN)
 ├── Advisory     ──> Local intentClassifier + multilingual agriAssistant engine
 ├── Storage      ──> localStorage (Farmer profiles, PBKDF2 hashes, History, Notes)
 └── Voice Output ──> POST /api/tts ──> server/ttsHandler.js ──> msedge-tts (MP3)
                          └─ (on offline/503/error) ──> Same-language Web SpeechSynthesis
```

---

## 8. Prerequisites

- **For Docker**: Docker Desktop / Docker Engine + Docker Compose v2 (`docker compose`)
- **For Local Node.js Development**: Node.js 20+ and npm

---

## 9. Local Development Instructions

```bash
npm install
npm run dev
```

Open Vite’s local URL (typically `http://localhost:5173`).
Notice `/api/tts` is mounted via `server/ttsPlugin.js` during `npm run dev` and `npm run preview`.

To run the built standalone Node production server locally on port 3000:

```bash
npm run build
npm start
```

Open `http://localhost:3000`.

---

## 10. Docker Setup Instructions

Rythu Mitra uses a two-stage `Dockerfile` (`node:20-alpine`):
1. **Builder stage**: Installs dependencies with `npm ci` and runs `npm run build` to produce `dist/`.
2. **Runner stage**: Installs production-only dependencies (`npm ci --omit=dev`), runs as non-root user `node`, exposes port `3000`, configures `/healthz` health checks, and runs `node server/productionServer.js`.

Start everything with one command:

```bash
docker compose up --build
```

Access the application at **`http://localhost:3000`**.

---

## 11. Environment Variables

No `.env` file is required. See [`.env.example`](.env.example):

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `NODE_ENV` | `production` | Controls safe production API error responses |
| `PORT` | `3000` | Port bound by `server/productionServer.js` |
| `TTS_PROVIDER` | `msedge-tts` | Set to `browser` or `disabled` to force `/api/tts` to return HTTP `503` and verify clean browser fallback |

---

## 12. Testing Instructions

Run the complete automated test suite and production build:

```bash
npm test
npm run build
```

Validate Docker Compose configuration:

```bash
docker compose config
```

`tests/multilingual.test.mjs` covers initialization, English default startup, consent-based location inference, all 5 languages, continuous/manual-verify speech recognition checks, multi-turn crop loss / disease / scheme flows & safety guards, Farmer ID security hashing/lockout/isolation, whole-response voice-lock consistency, pronunciation normalization, Vercel `api/tts.js`, and `server/productionServer.js` HTTP routes.

---

## 13. Known Limitations

1. **No Backend Database Yet**: Farmer accounts, security question hashes, conversation history, and notes live in browser `localStorage`. Client-side verification protects casual shared-device access cleanly, but is **not** server-grade authentication (anyone with local DevTools access can inspect browser storage).
2. **Neural TTS External Dependency**: `/api/tts` uses the unofficial `msedge-tts` Microsoft Edge ReadAloud consumer endpoint, which requires internet access and carries no commercial SLA. If blocked/offline, Rythu Mitra falls back transparently to browser `SpeechSynthesis` or text-only guidance.
3. **Pronunciation & Acoustic Quality**: Expressive `<mstts:express-as>` emotion tags and sub-regional spoken dialects (e.g., Rayalaseema Telugu vs. Telangana Telugu) are not supported on the `msedge-tts` endpoint. Actual perceptual naturalness across all 5 languages requires real human listening on speakers/headphones.
4. **Browser Web Speech API**: Microphone recognition support varies by browser engine (best on Chrome/Edge; unsupported on browsers lacking `SpeechRecognition`), where the app switches cleanly to typed input.

---

## 14. Future Roadmap

- **Post-Hackathon Backend & NoSQL Persistence**: Migrate farmer verification, session management, conversation history, and crop notes from browser `localStorage` to a backend API backed by **MongoDB** (NoSQL database) for cross-device persistence and server-enforced security.
- **Pluggable Commercial Indian Neural TTS Providers**: Support Azure AI Speech / Google Cloud TTS / AI4Bharat Indic TTS credentials via server environment variables when scaled beyond prototype usage.
- **Agronomy Knowledge Verification**: Expand structured state-level advisory links validated with agricultural extension officers and community pilots in Andhra Pradesh before widening regional rollouts.

---

## License

MIT — see [`LICENSE`](LICENSE).
