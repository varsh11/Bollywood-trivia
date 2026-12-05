# Bollywood-trivia
Bollywood trivia app for our Christmas party: 4 rounds, 3-4 teams, live scoring, a host cheat sheet.

A host-run Bollywood Trivia Night web app for a community Christmas dinner party (10–15 people, ages 30–40). No backend, no login, no server. Open it on a laptop/phone, project it to a TV, and host it round by round.

## How to play
1. Open the app and choose **Sample Mode** (5 questions per round, 20 total, practice questions) or **Full Game** (12 questions per round, 48 total, the best questions).
2. Set up 3 or 4 teams — team names and player names.
3. Each round starts with one simple instruction on screen. The host taps **Show Answer**, then taps the team that got it right. The app auto-calculates scores and the live leaderboard.
4. Rapid Fire (Round 4): first team to shout wins the chance. Correct +1, wrong −1.
5. The **Host Cheat Sheet** is a separate page (`#/cheat-sheet`) — all questions and answers for the current mode only, current question highlighted, team roster, award log with undo, and a Print button. It never appears on TV.

## Rounds
1. Finish the Dialogue — 12 full / 5 sample, 30 sec, +1 per true completion
2. Picture Round — 12 full / 5 sample, 30 sec, +1 per movie, from a cropped poster
3. Guess the Movie from Emojis — 12 full / 5 sample, 30 sec, +1 per movie
4. Rapid Fire Buzzer — 12 full / 5 sample, 10 sec, +1 correct / −1 wrong

Sample Mode questions are a totally separate, easier set — no main-game question appears in Sample Mode, so the best questions stay fresh for the real night. Sample scores never carry into the Full Game.

## Poster note (private party only)
Movie posters are copyrighted. For this private party app, the Picture Round uses stylised cropped-poster stand-ins (a key visual clue — motorcycle, mustard field, piano keys, etc. — with no actors and no title) rendered in the app, not reproduced official posters. Do not publish poster images from this app elsewhere.

## Design
Bollywood premiere night: near-black background, deep maroon, gold accents, large serif display type, big TV text and big host tap targets, 4.5:1 contrast. Design guidance was taken from the Anthropic `frontend-design` skill and the addyosmani `frontend-ui-engineering` skill, and components follow shadcn/ui patterns. The skill files themselves are not vendored in this repo — a cloned copy of one of those skill repos failed an execution-risk check during the build, so the skills were read and followed, not copied in. See the spec for install commands.

## Tech
Static HTML/CSS/JS, no build step, no framework. Data in `questions.json` (48 main) and `sample-questions.json` (20 sample). State in `localStorage`, separate for Sample and Full Game, refresh-safe. Deployed to GitHub Pages from `main` via `.github/workflows/pages.yml`.

## Spec
Full spec: `~/workspace/goals/community-christmas-dinner-party/files/bollywood-trivia-app-prototype.md` (in the builder's workspace; not in this repo).
