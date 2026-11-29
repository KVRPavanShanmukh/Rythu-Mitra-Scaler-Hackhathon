# Rythu Mitra — Hackathon Submission Checklist

Last audited: 2026-11-29

## GITHUB
- [ ] **Repository is public** *(Human action required: push local branch to GitHub and verify repo visibility is set to Public in GitHub repository settings)*.
- [ ] **All required source files are committed** *(Local changes ready; review `git status` and run `git add` + `git commit` + `git push`)*.
- [x] **No secrets are committed** *(Verified zero API keys, passwords, or `.env` files exist in repository; `.env` and `.env.*` ignored via `.gitignore`, template provided in `.env.example`)*.
- [x] **README is complete** *(`README.md` covers quick start `docker compose up --build`, `http://localhost:3000`, architecture, features, 5 languages/voices, `.env.example`, testing, limitations, and future MongoDB roadmap)*.

## DOCKER
- [x] **Dockerfile exists** *(Two-stage `node:20-alpine` build running `node server/productionServer.js` as non-root `node` user on port `3000` with `/healthz` health check)*.
- [x] **docker-compose.yml exists** *(Single-command service mapping host `3000:3000` with zero required `.env` file)*.
- [x] **One-command startup works / config validated** *(`docker compose config` passed cleanly; standalone `node server/productionServer.js` verified live on port `3000` returning HTTP `200` on `/`, SPA fallback `/history`, `/healthz`, and `/api/tts`)*.
- [ ] **Full `docker compose up --build` container run verified on machine with active Docker daemon** *(Docker Desktop Linux Engine pipe was not running in this environment during audit — run `docker compose up --build` on a running Docker Desktop host before submission)*.
- [x] **Port 3000 displays the application** *(Verified against built `dist/` served by `server/productionServer.js` on port `3000`)*.
- [x] **No .env file is required** *(Verified startup and tests run with zero `.env` file present)*.
- [x] **API endpoints work or limitations are clearly explained** *(`/api/tts` reuses shared `server/ttsHandler.js`; graceful HTTP `503` + browser `SpeechSynthesis` fallback verified when `TTS_PROVIDER=browser` or offline)*.

## TESTING
- [x] **Automated tests pass** *(`npm test` -> `20/20` tests passed, `0` failed, `0` skipped)*.
- [x] **Production build passes** *(`npm run build` -> exited with code `0`, `1628` modules built into `dist/`)*.
- [ ] **Real-human listening & physical device mic QA across all 5 languages** *(Automated tests verify `/api/tts` headers, MP3 generation, and voice locking; subjective voice naturalness & live Android/desktop Web Speech mic testing remain pending human review)*.

## DEMO
- [x] **Demo script prepared** *(`submission/demo-script.md` under 3 minutes with timestamped storyboard)*.
- [ ] **Actual video recorded** *(Human action required: record screen + voiceover following `submission/demo-script.md`)*.
- [ ] **Video is no longer than three minutes** *(Confirm final MP4 duration <= 3:00 before uploading)*.
- [ ] **YouTube upload completed** *(Upload as Public or Unlisted and paste link into submission form)*.

## PITCH
- [x] **PDF generated** *(`submission/pitch-deck.pdf` generated with 9 text-rich slides + editable `submission/pitch-deck-source.md`)*.
- [x] **All organizer-requested pitch topics covered** *(Covers Problem & Solution, Target Users, Voice/AI Tools & Dependencies, Cost/Availability Risk Mitigation, Launch Strategy, and Future Roadmap)*.
- [x] **No fabricated statistics or claims** *(No unverified user numbers, government approvals, or production security overclaims)*.

## LIVE LINK (OPTIONAL)
- [x] **Vercel compatibility configuration ready** *(`api/tts.js` serverless endpoint + `vercel.json` SPA rewrites verified)*.
- [ ] **Optional live hosting completed and tested** *(Optional: deploy via Vercel CLI/GitHub integration if desired for bonus points)*.
