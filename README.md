# Bollywood Trivia Night 🎬

**▶ Play now: https://varsh11.github.io/Bollywood-trivia/**

A free, host-run Bollywood trivia game for parties. One host runs the game on a TV or laptop, 2–6 teams shout out answers, and the app does the scoring. No accounts, no installs, no player phones needed.

Every game draws **fresh questions** from a 240-question bank (60 per round), so you can host again and again without repeats — and a shareable **game code** lets friends play the exact same set you did.

## How to host

1. Open the [live app](https://varsh11.github.io/Bollywood-trivia/) on your TV/laptop.
2. Pick **Quick Play** (5 questions/round, ~20 min) or **Full Game** (12/round, ~50 min).
3. Set up 2–6 teams with names and players.
4. Read each question aloud (or let the room read the TV). Tap the team that got it right — you can award points *before* revealing the answer, then hit **Show Answer** whenever you're ready. Made a mistake? **Undo** fixes it.
5. Keep the **Host Cheat Sheet** open on your phone (never on the TV) — it shows all answers for your drawn set, highlighted so you can spot them fast. You can also print it.

**Game codes:** every game gets a code like `Q-K7QX2M` (Quick Play) or `F-K7QX2M` (Full Game), shown on the setup screen — the prefix encodes the mode, so entering the code alone on any device loads the identical question set, no mode selection needed. You can also share the "Copy share link" URL (or paste a whole link into the code box). Great for rematches or playing along with friends in another city. The app also remembers questions you've already seen and deals you fresh ones next time.

## The rounds

| Round | Name | Time | Scoring |
|---|---|---|---|
| 1 | **Finish the Dialogue** — first half of a famous line is shown; shout the second half | 30s | +1 |
| 2 | **Guess the Movie from the One-Line Plot** — a funny, badly-described plot | 30s | +1 |
| 3 | **Guess the Movie from Emojis** | 30s | +1 |
| 4 | **Rapid Fire Buzzer** — first shout wins the chance | 10s | +1 correct, −1 wrong |

Questions get harder as each round goes on, and no movie repeats within a single game. Ties are settled by a release-year tie-breaker.

## Contribute questions 🙌

The bank lives in [`questions.json`](questions.json). To add questions, open a pull request adding entries to the right round:

```json
{ "id": "R2Q61", "prompt": "Your one-line plot clue…", "answer": "Movie Title", "movie": "Movie Title", "difficulty": "easy" }
```

- `difficulty` is `easy`, `medium`, or `hard` — aim for a balance in each round.
- Round 1: true dialogue completions only (prompt = first half, answer = exact second half).
- Round 2: no actor names and no title words in the clue.
- Round 3: emojis should be literal/iconic for the movie, not generic.
- Round 4: short factual Q&A answerable in 10 seconds.
- Run `node scripts/validate-questions.js` before submitting — it checks format and duplicates.

## Run locally / fork it

It's plain HTML/CSS/JS with no build step and no backend:

```bash
git clone https://github.com/varsh11/Bollywood-trivia.git
cd Bollywood-trivia
python3 -m http.server 8000   # then open http://localhost:8000
```

Scores and seen-question history live in your browser's localStorage. Deploy anywhere static (GitHub Pages, Netlify, Vercel…).

## License

[MIT](LICENSE) — free to use, fork, and host your own trivia night.

Made by **Varshkumar Patel**. If you host a game with it, a star on the repo is much appreciated ⭐
