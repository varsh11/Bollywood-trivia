# Bollywood-trivia
Bollywood trivia app for our Christmas party: 4 rounds, 3-4 teams, live scoring, a host cheat sheet.

**Live app:** https://varsh11.github.io/Bollywood-trivia/ — GitHub Pages, Deploy from a branch (`main`, `/` root). If this link shows 404, Pages has not finished enabling yet; check Settings > Pages in the repo.
**Repo:** https://github.com/varsh11/Bollywood-trivia
**Status as of 2026-12-05:** v1 built and pushed to `main`. All app files are in the repo. The GitHub Actions workflow file (`.github/workflows/pages.yml`) is **not** in the repo — it could not be pushed because the GitHub integration does not have the Workflows permission (403). Pages is therefore deployed from the branch, not from Actions. See "Deployment" below.

> **No questions or answers in this README.** The questions and answers live only in `questions.json` (Full Game) and `sample-questions.json` (Sample Mode), which the app loads at runtime. They are not listed here, so nobody can read the answers in advance from this public repo.

## What this is
A host-run Bollywood Trivia Night web app for a community Christmas dinner party — 10–15 people, ages 30–40, drinks and dinner. One host (Varshkumar Patel) runs the whole game from a laptop/phone and projects it to a TV. No backend, no login, no server, no accounts for players. Everyone else just watches the TV and shouts answers.

## Modes — Sample Mode vs Full Game
Choose on the Home screen. The two modes use **totally separate question sets** — no question appears in both.

| Mode | Questions per round | Total | Purpose |
|---|---|---|---|
| **Sample Mode** | 5 | 20 | Practice. Play around and show your wife before the party. Easier questions only. |
| **Full Game** | 12 | 48 | The real night. The best questions, saved for the party. |

Sample Mode shows a clear `SAMPLE MODE` badge on every screen. Sample scores are stored separately in `localStorage` and never carry into the Full Game. A "Back to Home / Start Full Game" button is always visible in Sample Mode. The Sample cheat sheet shows sample questions only.

## Rounds
All rounds use the same rules in both modes, except for the question count.

| Round | Name | Full / Sample | Time per question | Scoring |
|---|---|---|---|---|
| 1 | Finish the Dialogue | 12 / 5 | 30 sec | +1 per correct completion |
| 2 | Guess the Movie from the Picture | 12 / 5 | 30 sec | +1 per correct movie |
| 3 | Guess the Movie from Emojis | 12 / 5 | 30 sec | +1 per correct movie |
| 4 | Rapid Fire Buzzer | 12 / 5 | 10 sec | +1 correct, −1 wrong |

**Total: 48 Full Game questions + 20 Sample questions + a tie-breaker.**

### Round 1 — Finish the Dialogue
The app shows the first half of a famous line. The team must say the exact second half. Naming the movie alone does **not** count. Every question in the Full Game is a true completion.

### Round 2 — Guess the Movie from the Picture
Guess the movie from a picture. Each question shows a picture that is relevant to the movie — a key scene, object or place from it — with no actor faces and no title text. The pictures are AI-generated images made for this game, in `images/picture-round/` (12 Full Game + 5 Sample Mode). This app is for a private party only. Do not publish the pictures from this app elsewhere.

### Round 3 — Guess the Movie from Emojis
The app shows 4–6 emojis that tell the plot. Guess the movie. No audio, no Spotify, no Wi-Fi needed. This round replaced the original "Music in 5 Seconds" round and the later lyrics round.

### Round 4 — Rapid Fire Buzzer
The fast shout-out round. No turns — all 3–4 teams compete at the same time on every question. 10 seconds per question. First team to shout gets the chance. The host taps that team, then taps Correct (+1) or Wrong (−1). A wrong answer loses 1 point, and the other teams get another chance on the same question until the timer runs out or someone gets it right. No answer in 10 seconds = 0 points. The −1 stops teams shouting random guesses.

**Tie-breaker (only if tied at the top):** Guess the release year, closest wins. The host enters each tied team's guess; the app picks the closest.

## How to play (host)
1. Open the live app and choose **Sample Mode** (practice, 5 per round) or **Full Game** (12 per round).
2. Set up 3 or 4 teams — team names, player names (4–5 per team), team colours.
3. Each round starts with one simple instruction on the TV screen, for example Round 1: "Finish the line. First half is on screen — shout the second half." Round 2: "Guess the movie from the picture." Round 3: "Guess the movie from the emojis." Round 4: "Shout first. Right answer +1, wrong answer −1."
4. On each question, the host can award points **before** revealing the answer — tap a team (Round 4: tap a team, then Correct +1 or Wrong −1), then tap **Show Answer** whenever you want to reveal it on TV. The app auto-calculates per-round and total scores and re-sorts the live leaderboard. There is a one-step Undo for the last award, and a "No one got it" option (0 points).
5. After each round there is a Round Summary. At the end there is a Winner screen (confetti, final totals, Play Again / New Game).

## Host Cheat Sheet
A **separate page** in the app, route `#/cheat-sheet`, host-only. It never appears on the TV view and never auto-opens at the start of a round.
It shows, for the current mode only (48 main questions, or 20 sample questions — never mixed): the current question highlighted with its correct answer in large text, the next 2 questions, all questions and answers grouped by round, the team roster, a live award log with undo, and live scores. There is a Print button for a paper backup.
Use it to check an answer *before* you tap Show Answer on the TV screen.

## Scoring (auto-calculated — the host never does maths)
- Round 1: correct completion = +1
- Round 2: correct movie = +1
- Round 3: correct movie = +1
- Round 4: correct = +1, wrong = −1, no answer = 0
- Tie-breaker: closest year wins
- Leaderboard = R1 + R2 + R3 + R4, sorted highest first. Full Game maximum: 48 points (12 per round). Sample Mode maximum: 20 points.

## Files in this repo
- `index.html` — app entry point
- `app.js` — all game logic: modes, setup, rounds, timer, scoring, leaderboard, cheat sheet, localStorage
- `styles.css` — Bollywood premiere-night styling
- `questions.json` — 48 Full Game questions (12 per round) + tie-breaker
- `sample-questions.json` — 20 Sample Mode questions (5 per round)
- `images/picture-round/` — 17 picture-clue images for Round 2 (12 Full Game + 5 Sample Mode)
- `README.md` — this file
- `.github/workflows/pages.yml` — **not in this repo** (see Deployment). It exists in the builder's local copy only.

Note: the questions and answers themselves are in the two JSON data files, as they have to be for the app to run. This README does not list them.

## Tech
Static HTML/CSS/JS, no build step, no framework, no backend, no login. This is a deliberate choice for this v1: the original spec proposed React + Vite + TypeScript + Tailwind v4 + shadcn/ui, but the built app is static HTML/CSS/JS so it deploys reliably to GitHub Pages with no build. Data is in `questions.json` and `sample-questions.json`, so questions can be edited without touching code. State is in `localStorage`, separate for Sample and Full Game, refresh-safe. Works offline after first load (no Spotify — Spotify was excluded from v1 because it needs Premium/OAuth and playback is risky on the night).

## Design
Bollywood premiere night: near-black background (`#140509`), deep maroon, gold accents, large serif display type for movie titles, clean sans for scores, big TV text (question 48px+, emojis 96px+), big host tap targets (48px+), 4.5:1 contrast. Design guidance was taken from the Anthropic `frontend-design` skill and the addyosmani `frontend-ui-engineering` skill, and components follow shadcn/ui patterns. The skill files themselves are **not** vendored in this repo — the skills were read and followed, not copied in. Install commands are in the full spec (see below).

## Deployment
GitHub Pages, **Deploy from a branch**: branch `main`, folder `/` (root). Live URL: https://varsh11.github.io/Bollywood-trivia/
- The GitHub Actions workflow (`.github/workflows/pages.yml`) is not in the repo and is not used. Pushing it failed with `403 Resource not accessible by integration` — creating files under `.github/workflows/` needs the Workflows permission, which the GitHub integration does not have.
- Pushing files in bulk via `push_files` also failed with the same 403 on the git/trees API. Files were pushed one by one via the Contents API (`create_or_update_file`), which works.
- To run locally: serve this folder with any static server (for example `python3 -m http.server`) and open `index.html`. Opening the file directly may fail to load the JSON files in some browsers.

## Testing done (2026-12-05)
- `node --check app.js` passed.
- JSON validated: Full Game 12/12/12/12 = 48, Sample 5/5/5/5 = 20, prompt overlap between main and sample = 0.
- Local HTTP server: `index.html`, `questions.json`, `sample-questions.json`, `app.js` all returned 200.
- Sample Mode click-through end to end passed: Home → Setup → all 4 rounds → Winner, sample scores stored separately, cheat sheet showed sample Q&As only.
- Full Game smoke test passed: Intro shows "12 questions", first question is "Bade bade deshon…", cheat sheet shows Full Game Q&As only.

## Full spec
The full prototype/spec (rounds, screens, scoring, skills, Claude Code brief) is at `~/workspace/goals/community-christmas-dinner-party/files/bollywood-trivia-app-prototype.md` in the builder's workspace; it is not in this repo.
