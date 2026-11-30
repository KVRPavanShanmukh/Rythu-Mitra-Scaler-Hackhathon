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
- **Farmer ID Verification & Persistence**: Unique 5–6 digit Farmer ID with duplicate auto-reassignment, salted PBKDF2-SHA256 hashed security question/answer verification, 5-attempt lockout throttling, and persistent multi-device session management backed by **Supabase PostgreSQL**.
- **Multi-Tab Experience**: **Speak**, **History** (preserves original language per conversation, synced with PostgreSQL), and **Notes** (voice-dictated or saved AI guidance, synced with PostgreSQL).
- **Voice Testing Utility**: Built-in comparison page accessible at `/#/voice-test` (plus a floating dev toggle in `npm run dev`).

---

## 5. Supported Languages & Voice Architecture

### Configured Default Voices (`TTS_PROVIDER=existing`)

| Language | Recognition Locale | Primary Neural TTS Voice | Gender | Neural Fallback Policy |
| :--- | :--- | :--- | :--- | :--- |
| English (India) | `en-IN` | `en-IN-NeerjaExpressiveNeural` | Female | Strict same-language `SpeechSynthesis` |
| Telugu (`తెలుగు`) | `te-IN` | `te-IN-ShrutiNeural` | Female | Strict `te-*` same-gender fallback |
| Tamil (`தமிழ்`) | `ta-IN` | `ta-IN-PallaviNeural` | Female | Strict `ta-*` same-gender fallback |
| Kannada (`ಕನ್ನಡ`) | `kn-IN` | `kn-IN-GaganNeural` | Male | Strict `kn-*` same-gender fallback |
| Malayalam (`മലയാളം`) | `ml-IN` | `ml-IN-MidhunNeural` | Male | Strict `ml-*` same-gender fallback |

### Pluggable TTS Providers (`server/tts/providerManager.js`)

Rythu Mitra keeps `TTS_PROVIDER=existing` (`msedge-tts`) as the zero-key default so startup never requires paid API credentials, while optionally supporting **Sarvam Bulbul** and **Google Cloud Chirp 3 HD** cleanly on the server side:

| `TTS_PROVIDER` | Backend Provider | Models / Languages Supported | Credentials Required | Commercial Cost Note |
| :--- | :--- | :--- | :--- | :--- |
| `existing` *(default)* | Microsoft Edge Consumer TTS (`msedge-tts`) | `en-IN`, `te-IN`, `ta-IN`, `kn-IN`, `ml-IN` | None | Unofficial consumer-service integration with **no guaranteed SLA** |
| `sarvam` | Sarvam Bulbul ([adapter](server/tts/providers/sarvamProvider.js)) | `bulbul:v4-flash` supports all 5 (`en`, `te`, `ta`, `kn`, plus `ml-IN` via valid v4 cross-language personas); `bulbul:v3` available as alternative across all 5 (`rahul`/`priya`) | `SARVAM_API_KEY` | Usage billed by Sarvam AI beyond free/trial credits |
| `google` | Google Cloud Chirp 3 HD ([adapter](server/tts/providers/googleTtsProvider.js)) | `*-Chirp3-HD-*` across `en-IN`, `te-IN`, `ta-IN`, `kn-IN`, `ml-IN` (text-only; no SSML/rate/pitch sent) | `GOOGLE_APPLICATION_CREDENTIALS` or `GOOGLE_SERVICE_ACCOUNT_JSON` + optional `GOOGLE_CLOUD_PROJECT` | Billed per character by Google Cloud |
| `auto` | Multi-provider priority (`SARVAM → GOOGLE → EXISTING`) | Filters automatically to configured & language-supported providers; whole-response lock (never mixes providers mid-reply) | Optional | Falls back cleanly if cloud keys absent |
| `browser` / `disabled` | Disabled neural server | Forces HTTP `503` on `/api/tts` and activates matching-language browser `SpeechSynthesis` | None | Free (local browser voices) |

### Comparing Providers & Listening Evaluation (`/#/voice-test`)

Open **`http://localhost:3000/#/voice-test`** (or `http://localhost:5173/#/voice-test` in `npm run dev`) to compare **Existing Microsoft**, **Sarvam Bulbul**, and **Google Chirp 3 HD** side by side using identical 3-sentence agricultural samples (greeting, agronomic explanation, and empathetic follow-up) across all 5 languages.
- The comparison screen uses **no** browser fallback, displays the exact `provider`, `model`, `voiceId`, `locale`, request `latencyMs`, and `fallback` status returned by the server, and clearly reports missing server credentials if cloud keys are unset.

---

## 6. Technology Stack

- **Frontend**: React 19, Vite 6, Tailwind CSS v4, `lucide-react`
- **Voice Input**: Browser Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) + typed fallback + inline **Custom User Question**
- **Voice Output**:
  - Multi-provider server synthesis via `/api/tts` (`server/tts/providerManager.js`): `msedge-tts` (`existing` default), `sarvam-bulbul`, `google-chirp3-hd`, plus `/api/tts/providers` metadata endpoint
  - Conversational speech style classification (`GREETING`, `FRIENDLY`, `EMPATHETIC`, `REASSURING`, `CURIOUS`, `INFORMATIVE`, `CAUTIOUS`, `ENCOURAGING`, `URGENT`) and language-isolated agricultural pronunciation dictionaries ([`agriculturalPronunciation.js`](src/services/tts/agriculturalPronunciation.js))
  - Offline/Error Fallback: Matching-language browser Web `SpeechSynthesis` API
- **Production Runtime (Docker)**: Node.js 20 Alpine HTTP server (`server/productionServer.js`) serving built `dist/` static assets, SPA fallback routes, `/healthz`, `/api/tts`, and `/api/tts/providers`
- **Serverless Compatibility (Optional Vercel)**: `api/tts.js`, `api/tts/providers.js`, and `vercel.json`
- **Database & Persistence**: Supabase PostgreSQL (via `@supabase/supabase-js` or `pg.Pool`), normalized tables (`farmers`, `farmer_sessions`, `farmer_notes`, `farmer_conversations`, `farmer_migration_logs`), token SHA-256 session store, and automated SQL schema migrations

---

## 7. Architecture Overview

```text
Browser (React SPA)
 ├── Voice Input  ──> Web Speech API (en-IN | te-IN | ta-IN | kn-IN | ml-IN)
 ├── Advisory     ──> Local intentClassifier + multilingual agriAssistant + Custom User Question
 ├── Authentication  ──> POST /api/auth/register | question | login | logout
 ├── Profile & Notes ──> GET/PUT /api/farmer/profile (PostgreSQL farmer_sessions, farmer_notes)
 └── Voice Output ──> POST /api/tts ──> server/ttsHandler.js ──> providerManager.js
                                                                   ├── existing (msedge-tts default)
                                                                   ├── sarvam   (Bulbul v4-flash / v3)
                                                                   └── google   (Chirp 3 HD MP3)
                          └─ (on offline/503/missing key) ──> Matching-language Web SpeechSynthesis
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

No `.env` file is required. Rythu Mitra starts in `TTS_PROVIDER=existing` mode by default. See [`.env.example`](.env.example):

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `NODE_ENV` | `production` | Controls safe production API error responses |
| `PORT` | `3000` | Port bound by `server/productionServer.js` |
| `DATABASE_URL` | *(unset)* | PostgreSQL connection URI for Supabase or direct Postgres |
| `SUPABASE_URL` | *(unset)* | Supabase project URL (e.g. `https://xyz.supabase.co`) |
| `SUPABASE_SERVICE_ROLE_KEY` | *(unset)* | Supabase Service Role Key (server-only; bypasses RLS for auth) |
| `SESSION_SECRET` | `rythu-mitra-secure-session-key-2026` | Server-side HMAC secret for token hashing |
| `TTS_PROVIDER` | `existing` | One of `existing` (`msedge-tts`), `sarvam`, `google`, `auto`, `browser`, `disabled` |
| `TTS_AUTO_ORDER` | `sarvam,google,existing` | Priority order used when `TTS_PROVIDER=auto` |
| `SARVAM_API_KEY` | *(unset)* | Server-only API key enabling Sarvam Bulbul TTS |
| `SARVAM_MODEL` / `SARVAM_SPEAKER_*` | `bulbul:v4-flash` (`bulbul:v3` alternative incl. `ml` default `rahul`) | Optional model/speaker overrides (`te`/`ta`/`kn`/v4-`ml` defaults are cross-language personas) |
| `GOOGLE_APPLICATION_CREDENTIALS` | *(unset)* | Path to Google Cloud service-account JSON file (server-side only) |
| `GOOGLE_SERVICE_ACCOUNT_JSON` | *(unset)* | Inline service-account JSON alternative (for containers/serverless) |
| `GOOGLE_CLOUD_PROJECT` | *(unset)* | Optional billing/quota project header (`x-goog-user-project`) |

To disable all external neural providers completely, set `TTS_PROVIDER=browser` or `TTS_PROVIDER=disabled`. All external keys live strictly on the server and are never exposed via `VITE_` client environment variables.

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

1. **Database Configuration Prerequisite**: Farmer authentication, security question verification, conversation history, and notes require a running Supabase PostgreSQL project or connection string (`DATABASE_URL` / `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`). If unconfigured, the app returns a clear `DATABASE_UNAVAILABLE` notification without silent or insecure local bypasses.
2. **External Neural TTS Dependencies & Costs**: Default `existing` (`msedge-tts`) relies on an **unofficial Microsoft Edge consumer-service integration with no guaranteed SLA** and should not be claimed as production-grade guaranteed availability. Enabling `sarvam` or `google` requires your own credentials and may incur per-character API charges beyond any provider free credits; verify provider pricing, quotas, and commercial terms before production deployment.
3. **Provider-Specific Feature Bounds & Listening Verification**: Google Cloud Chirp 3 HD does not support SSML input or `speakingRate`/`pitch` overrides; `msedge-tts` does not support `<mstts:express-as>` emotion tags; Sarvam `bulbul:v4-flash` supports all 5 locales (`en-IN`, `te-IN`, `ta-IN`, `kn-IN`, and `ml-IN` via cross-language v4 personas since dedicated Malayalam personas are unavailable, with `bulbul:v3` kept as an alternative), and `simran_en_customer`/`shubh_enhi_ads` on `te`/`ta`/`kn`/`ml` are cross-language choices rather than native-language optimized personas; none generate district-level rural dialects. Subjective naturalness across all 5 languages requires real human listening via `/#/voice-test`.
4. **Browser Web Speech API**: Microphone recognition support varies by browser engine (best on Chrome/Edge; unsupported on browsers lacking `SpeechRecognition`), where the app switches cleanly to typed input.

---

## 14. Future Roadmap

- **PostgreSQL Row-Level Security (RLS) Advanced Policies**: Extend Supabase custom JWT integration to enable direct authenticated Supabase client queries where desired.
- **Pluggable Commercial Indian Neural TTS Providers**: Support Azure AI Speech / Google Cloud TTS / AI4Bharat Indic TTS credentials via server environment variables when scaled beyond prototype usage.
- **Agronomy Knowledge Verification**: Expand structured state-level advisory links validated with agricultural extension officers and community pilots in Andhra Pradesh before widening regional rollouts.

---

## License

MIT — see [`LICENSE`](LICENSE).
