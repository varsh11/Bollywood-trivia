# Bollywood-trivia
Bollywood trivia app for our Christmas party: 4 rounds, 3-4 teams, live scoring, a host cheat sheet.

**Live app:** https://varsh11.github.io/Bollywood-trivia/ — GitHub Pages, Deploy from a branch (`main`, `/` root). If this link shows 404, Pages has not finished enabling yet; check Settings > Pages in the repo.
**Repo:** https://github.com/varsh11/Bollywood-trivia
**Status as of 2026-12-05:** v1 built and pushed to `main`. All app files are in the repo. The GitHub Actions workflow file (`.github/workflows/pages.yml`) is **not** in the repo — it could not be pushed because the GitHub integration does not have the Workflows permission (403). Pages is therefore deployed from the branch, not from Actions. See "Deployment" below.

## What this is
A host-run Bollywood Trivia Night web app for a community Christmas dinner party — 10–15 people, ages 30–40, drinks and dinner. One host (Varshkumar Patel) runs the whole game from a laptop/phone and projects it to a TV. No backend, no login, no server, no accounts for players. Everyone else just watches the TV and shouts answers.

## Modes — Sample Mode vs Full Game
Choose on the Home screen. The two modes use **totally separate question sets** — no question appears in both.

| Mode | Questions per round | Total | Purpose |
|---|---|---|---|
| **Sample Mode** | 5 | 20 | Practice. Play around and show your wife before the party. Easier / okayish questions only. |
| **Full Game** | 12 | 48 | The real night. The best questions, saved for the party. |

Sample Mode shows a clear `SAMPLE MODE` badge on every screen. Sample scores are stored separately in `localStorage` and never carry into the Full Game. A "Back to Home / Start Full Game" button is always visible in Sample Mode. The Sample cheat sheet shows sample questions only.

## Rounds
All rounds use the same rules in both modes, except for the question count.

| Round | Name | Full / Sample | Time per question | Scoring |
|---|---|---|---|---|
| 1 | Finish the Dialogue | 12 / 5 | 30 sec | +1 per correct completion |
| 2 | Picture Round | 12 / 5 | 30 sec | +1 per correct movie |
| 3 | Guess the Movie from Emojis | 12 / 5 | 30 sec | +1 per correct movie |
| 4 | Rapid Fire Buzzer | 12 / 5 | 10 sec | +1 correct, −1 wrong |

**Total: 48 Full Game questions + 20 Sample questions + a tie-breaker.**

### Round 1 — Finish the Dialogue
The app shows the first half of a famous line. The team must say the exact second half. Naming the movie alone does **not** count. Every question in the Full Game is a true completion — this was fixed after "Kitne aadmi the?" was flagged as not a completion.

Full Game (12):
1. "Bade bade deshon mein aisi chhoti chhoti baatein…" → "…hoti rehti hain, Senorita" — Dilwale Dulhania Le Jayenge
2. "Mogambo…" → "…khush hua" — Mr. India
3. "All izz…" → "…well" — 3 Idiots
4. "Ek baar jo maine commitment kar di…" → "…toh main khud ki bhi nahi sunta" — Wanted
5. "Mere paas bangla hai, gaadi hai, bank balance hai, tumhare paas kya hai?" → "Mere paas maa hai" — Deewaar
6. "Babumoshai, zindagi badi honi chahiye…" → "…lambi nahi" — Anand
7. "Don ko pakadna mushkil hi nahi…" → "…namumkin hai" — Don
8. "Picture abhi baaki hai…" → "…mere dost" — Om Shanti Om
9. "Jo dar gaya, samjho…" → "…mar gaya" — Sholay
10. "Tareekh pe tareekh, tareekh pe tareekh, tareekh pe tareekh milti rahi hai, lekin insaaf…" → "…nahi mila, my lord" — Damini
11. "Jaa Simran jaa…" → "…jee le apni zindagi" — Dilwale Dulhania Le Jayenge
12. "Rishte mein to hum tumhare baap lagte hain, naam hai…" → "…Shahenshah" — Shahenshah

Sample (5, sample-only):
1. "Hum ek baar jeete hain, ek baar marte hain, shaadi bhi ek baar hoti hai, aur pyaar…" → "…ek baar hota hai" — Kuch Kuch Hota Hai
2. "Pushpa, I hate tears…" → "…inhe ponch dalo" — Amar Prem
3. "Dosti ka ek usool hai madam…" → "…no sorry, no thank you" — Maine Pyar Kiya
4. "Yeh haath humko de de…" → "…Thakur" — Sholay
5. "Yeh dosti hum nahi todenge…" → "…todenge dum magar, tera saath na chhodenge" — Sholay

### Round 2 — Picture Round
Guess the movie from a cropped poster. The builder (Mouser, not the host) was to source, crop, and verify all posters. **In this v1 build, no official posters were fetched and no binary images are in the repo**, because the bulk push path only accepts UTF-8 text files. The Picture Round therefore uses stylised cropped-poster stand-in cards in the app — a key visual clue with no actors and no title — for these movies:

Full Game (12): Sholay (motorcycle + sidecar), Dilwale Dulhania Le Jayenge (mustard field + train), 3 Idiots (scooter + graduation caps), Chak De! India (hockey sticks + blue jerseys), Munna Bhai M.B.B.S. (white kurta + transistor radio), Andhadhun (piano keys), Jab We Met (train window + pink dress detail), Dangal (wrestling mat + medals), Bajrangi Bhaijaan (suitcase + desert road), Dil Chahta Hai (Goa beach / car), Lagaan (cricket pitch / bat), Queen (Eiffel Tower / suitcase).

Sample (5): Chennai Express (train/station), Hera Pheri, Golmaal, Barfi!, PK (radio/alien).

Movie posters are copyrighted. This app is for a private party only. Do not publish poster images from this app elsewhere.

### Round 3 — Guess the Movie from Emojis
The app shows 4–6 emojis that tell the plot. Guess the movie. No audio, no Spotify, no Wi-Fi needed. This round replaced the original "Music in 5 Seconds" round and the later lyrics round.

Full Game (12):
1. 🚂 🇬🇧 ➡️ 🇮🇳 🌾 💑 → Dilwale Dulhania Le Jayenge
2. 🏏 🇬🇧 🇮🇳 🌧️ 🏆 → Lagaan
3. 🎓 📚 🛵 👬 😂 → 3 Idiots
4. 🏑 👩 👩 🏆 🇮🇳 → Chak De! India
5. 🤼 👨 👧 👧 🥇 → Dangal
6. 🚆 💔 🏃‍♀️ 💍 ❤️ → Jab We Met
7. 🏥 😎 ❤️ 👨‍⚕️ → Munna Bhai M.B.B.S.
8. 👧 🇵🇰 🚶‍♂️ ❤️ 🏠 → Bajrangi Bhaijaan
9. 🎹 👨‍🦯 🔪 😱 → Andhadhun
10. 👑 ⚔️ 🏰 💪 🦁 → Baahubali
11. 🚗 🇪🇸 👬 🎉 → Zindagi Na Milegi Dobara
12. 👸 🇫🇷 ✈️ 💪 → Queen

Sample (5):
1. 🚆 💃 ❤️ → Chennai Express
2. 👽 📻 🤔 → PK
3. 👨‍👩‍👧‍👦 💍 🎉 → Hum Aapke Hain Koun..!
4. 😂 🏠 👬 → Hera Pheri
5. 🎬 🌟 💃 → Om Shanti Om

### Round 4 — Rapid Fire Buzzer
The fast shout-out round. No turns — all 3–4 teams compete at the same time on every question. 10 seconds per question. First team to shout gets the chance. The host taps that team, then taps Correct (+1) or Wrong (−1). A wrong answer loses 1 point, and the other teams get another chance on the same question until the timer runs out or someone gets it right. No answer in 10 seconds = 0 points. The −1 stops teams shouting random guesses.

Full Game (12, the best 12 of the old 15 — Farhan/Raju, Simran/Kajol, and Munni were dropped):
1. Which film had Aamir Khan as Rancho? → 3 Idiots
2. Who sang "Tujhe Dekha To"? → Kumar Sanu and Lata Mangeshkar
3. Shah Rukh Khan's character in DDLJ? → Raj Malhotra
4. Director of Lagaan? → Ashutosh Gowariker
5. Which film won 8 Academy Awards in 2009? → Slumdog Millionaire
6. Amitabh Bachchan's character in Sholay? → Jai
7. Director of Munna Bhai M.B.B.S.? → Rajkumar Hirani
8. Kareena Kapoor's character in Jab We Met? → Geet
9. Salman Khan's debut as a lead hero? → Maine Pyar Kiya (1989)
10. The coach's name in Chak De! India? → Kabir Khan
11. What does K3G stand for? → Kabhi Khushi Kabhie Gham
12. Zindagi Na Milegi Dobara — the friends' trip is in which country? → Spain

Sample (5):
1. Who played Chulbul Pandey? → Salman Khan — Dabangg
2. Which movie is "Munni Badnaam Hui" from? → Dabangg
3. Who directed 3 Idiots? → Rajkumar Hirani
4. SRK's character in Chennai Express? → Rahul
5. Which film stars Ranbir as Barfi? → Barfi!

**Tie-breaker (only if tied at the top):** Guess the release year, closest wins — Sholay (1975), Dilwale Dulhania Le Jayenge (1995), Lagaan (2001), 3 Idiots (2009). The host enters each tied team's guess; the app picks the closest.

## How to play (host)
1. Open the live app and choose **Sample Mode** (practice, 5 per round) or **Full Game** (12 per round).
2. Set up 3 or 4 teams — team names, player names (4–5 per team), team colours.
3. Each round starts with one simple instruction on the TV screen, for example Round 1: "Finish the line. First half is on screen — shout the second half." Round 2: "Guess the movie from the cropped poster." Round 3: "Guess the movie from the emojis." Round 4: "Shout first. Right answer +1, wrong answer −1."
4. On each question, the host taps **Show Answer** to reveal the answer on TV, then taps the team that got it right. The app auto-calculates per-round and total scores and re-sorts the live leaderboard. There is a one-step Undo for the last award, and a "No one got it" option (0 points).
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
- `README.md` — this file
- `.github/workflows/pages.yml` — **not in this repo** (see Deployment). It exists in the builder's local copy only.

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
