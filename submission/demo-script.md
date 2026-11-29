# Rythu Mitra — Three-Minute Hackathon Demo Script & Storyboard

**Target Runtime**: `2 minutes 50 seconds` (strictly under the 3:00 maximum)  
**App URL**: `http://localhost:3000` (started via `docker compose up --build`)  
**Browser Recommendation**: Google Chrome or Microsoft Edge on desktop/laptop (for live Web Speech recognition + audio playback).

---

## Pre-Recording Preparation
1. Run `docker compose up --build -d` (or `npm run build && npm start`) and confirm `http://localhost:3000` loads cleanly in Chrome/Edge.
2. Open browser DevTools → Application → Local Storage (`http://localhost:3000`) and clear site data so the demo starts cleanly in **English by default**.
3. Ensure system audio and microphone permissions are enabled on `localhost:3000`.
4. Keep audio clear; if your environment is noisy during recording, click the **Typed Input fallback ("Or type instead")** or pre-edited transcript box smoothly without stalling.

---

## Timestamped Storyboard & Narration

### 0:00 – 0:15 | Introduction & Value Proposition
- **Screen**: Rythu Mitra Setup / Welcome screen opened at `http://localhost:3000` in **English (default)**.
- **Actions**: Keep mouse steady over the Rythu Mitra header, language selector (`English`, `తెలుగు`, `தமிழ்`, `ಕನ್ನಡ`, `മലയാളം`), and free-service badge.
- **Narration**:
  > "Hello judges! This is Rythu Mitra — a multilingual, voice-first agricultural assistant built for farmers across South India. Many farmers struggle with text-heavy portals and language barriers. Rythu Mitra lets farmers speak naturally in their own language, verify what was understood, and get step-by-step guidance without complicated typing."

---

### 0:15 – 0:40 | First-Time Experience, Location Consent & Manual Language Selection
- **Screen**: Setup Screen (`English` default → optional `"Use my location to suggest my language"` → Registration).
- **Actions**:
  1. Point out the app opens in **English** by default.
  2. Click **`Use my location to suggest my language`** (if mocking AP location or showing consent dialog; alternatively click **`తెలుగు (Telugu)`** directly so you control timing smoothly). Explain that location is strictly opt-in, never stored, and never auto-switches language.
  3. Switch manually to **`తెలుగు (Telugu)`** (or stay on English for registration clarity, then switch to Telugu).
  4. Select a Security Question (e.g., *"What is your village?"*), type `"Tenali"`, click **`Create Random Farmer ID`**, note the assigned 5–6 digit ID, and pick **`కోస్తా ఆంధ్ర యాస (Coastal Andhra)`**.
- **Narration**:
  > "Notice Rythu Mitra opens in English by default and never reads GPS silently or forces a language change. For onboarding, a farmer gets a simple 5-to-6-digit Farmer ID protected with a personal security question — no complex passwords — and chooses their regional vocabulary context."

---

### 0:40 – 1:10 | Voice Input & Mandatory Manual Verification (Telugu)
- **Screen**: Main **Speak** tab (`WelcomeScreen` with large green Microphone button + `"Speech recognition language: తెలుగు (te-IN)"`).
- **Actions**:
  1. Tap the large **Speak (`మాట్లాడండి`)** microphone button.
  2. Speak cleanly in Telugu: `"నా వరి పంట భారీ వర్షాల వల్ల నాశనం అయింది."` (or click `"Or type instead"` / edit the recognized draft box if mic picks up background noise).
  3. Show the editable draft text box (`SpokenDraftVerifier`) updating while recording stays active across pauses.
  4. Pause briefly to emphasize the **`నిర్ధారించి పంపండి` (Confirm & Send)** button — never auto-submitting an unverified transcript!
  5. Click **`నిర్ధారించి పంపండి`**.
- **Narration**:
  > "When the farmer speaks in Telugu, recognition runs continuously across pauses so they aren't cut off mid-sentence. Most importantly, Rythu Mitra never auto-submits raw voice text — the farmer can inspect, edit, and only sends after clicking Confirm and Send."

---

### 1:10 – 1:40 | Interactive Multi-Turn Agricultural Conversation (Crop Loss Flow)
- **Screen**: Active Conversation Thread (`VoiceAssistantView`) showing empathetic first response + clickable location chips.
- **Actions**:
  1. Let the Telugu neural voice (`te-IN-ShrutiNeural`) speak the brief, empathetic opening aloud (showing the live `"Speaking in తెలుగు..."` / Stop & Replay controls).
  2. Point out that Rythu Mitra correctly identified **Crop Loss Compensation** instead of mistakenly diagnosing a plant disease.
  3. Show the interactive one-question-at-a-time prompt asking for area, with clickable answer chips below.
- **Narration**:
  > "Instead of confusing flood crop damage with a leaf disease or dumping a long wall of text, Rythu Mitra acknowledges the situation empathetically, speaks concisely using a consistent regional neural voice, and asks one clear follow-up question at a time."

---

### 1:40 – 2:05 | Follow-Up Chips, Safety Rules & Verified Portals
- **Screen**: Multi-turn continuation inside `VoiceAssistantView`.
- **Actions**:
  1. Quickly click through 3–4 answer chips (`విజయవాడ దగ్గర గన్నవరం` → `2 ఎకరాలు` → `మొత్తం పంట నాశనమైంది` → `నిన్న` → `అవును`).
  2. Show the structured final guidance card + official clickable portal links (`apagrisnet.gov.in`, `pmfby.gov.in`, `te.vikaspedia.in`) while spoken TTS reads only a concise summary (skipping URLs and long legal disclaimers).
  3. Click **`నోట్స్లో సేవ్ చేయండి` (Save to Notes)**.
- **Narration**:
  > "As the farmer selects or speaks each answer, Rythu Mitra remembers prior context and skips redundant questions. It safely directs farmers to their Rythu Seva Kendra and official portals without ever inventing compensation amounts, deadlines, or chemical dosages. With one tap, the guidance saves to Notes."

---

### 2:05 – 2:30 | Switching to Another South Indian Language & Voice Test Utility
- **Screen**: Header Language Picker (`தமிழ்` / `ಕನ್ನಡ` / `മലയാളം` / `English`) OR `/#/voice-test` Voice Testing Page.
- **Actions**:
  1. Open the Header language selector and switch to **`தமிழ் (Tamil)`** or **`English`** — showing UI tabs, mic locale indicator (`ta-IN` / `en-IN`), and controls update immediately while History count and Farmer ID remain intact.
  2. Optionally open `http://localhost:3000/#/voice-test` briefly (2–3 seconds) to show the 5 dedicated voices (`Neerja`, `Shruti`, `Pallavi`, `Gagan`, `Midhun`) and click **Stop** smoothly.
- **Narration**:
  > "Farmers can switch seamlessly across English, Telugu, Tamil, Kannada, and Malayalam anytime without losing their Farmer ID, history, or notes. Each language locks to a dedicated speech recognition locale and configured regional voice."

---

### 2:30 – 2:45 | History & Personal Notes Persistence
- **Screen**: **History (`పాత చరిత్ర`)** tab and **Notes (`నా నోట్స్`)** tab.
- **Actions**:
  1. Click the **History** tab — show the saved Telugu conversation preserved in its original Telugu language badge (`తెలుగులో భద్రపరిచాము`), with Replay and Continue buttons.
  2. Click the **Notes** tab — show the structured saved note containing the collected farm summary (crop, area, acreage, insurance) plus browser-local storage transparency note.
- **Narration**:
  > "Inside History, earlier conversations remain preserved in their original language so they can be replayed or resumed anytime. Inside Notes, farmers can save advice or dictate personal farm reminders stored directly in their browser."

---

### 2:45 – 3:00 | Summary & Future Roadmap
- **Screen**: Return briefly to **Speak** tab (`Rythu Mitra` header visible).
- **Narration**:
  > "Rythu Mitra runs with one Docker Compose command on port 3000 with zero required secrets or API keys, falling back transparently if offline. After this hackathon prototype, we plan to add a MongoDB-backed server API for multi-device accounts and conduct field listening pilots with farmers across Andhra Pradesh and South India. Thank you!"

---

## Pre-Upload YouTube Checklist
- [ ] Total video duration verified **<= 3 minutes 00 seconds**.
- [ ] Recorded at `1080p` (`1920x1080`) with readable font size and minimal background noise.
- [ ] Audio clearly audible without overlapping TTS voices.
- [ ] Shows the actual application running locally at `http://localhost:3000` (not static screenshots).
- [ ] Uploaded to YouTube as **Public** or **Unlisted** (not Private).
- [ ] Video link added to hackathon submission form.
