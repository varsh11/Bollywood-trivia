#!/usr/bin/env node
/* Validate the question bank: format, counts, duplicates.
   Usage: node scripts/validate-questions.js */
const fs = require('fs');
const path = require('path');
const bank = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'questions.json'), 'utf8'));
let errors = [], warnings = [];
const ids = new Set(), prompts = new Set();
if (!Array.isArray(bank.rounds) || bank.rounds.length !== 4) errors.push('bank.rounds must have exactly 4 rounds');
(bank.rounds || []).forEach((r, ri) => {
  const qs = r.questions || [];
  const byDiff = { easy: 0, medium: 0, hard: 0 };
  qs.forEach(q => {
    if (!q.id || !q.prompt || !q.answer || !q.difficulty) errors.push(`Round ${ri + 1}: question missing id/prompt/answer/difficulty: ${JSON.stringify(q).slice(0, 80)}`);
    if (!['easy', 'medium', 'hard'].includes(q.difficulty)) errors.push(`${q.id}: bad difficulty ${q.difficulty}`);
    else byDiff[q.difficulty]++;
    if (ids.has(q.id)) errors.push(`duplicate id ${q.id}`); ids.add(q.id);
    const p = String(q.prompt).toLowerCase().trim();
    if (prompts.has(p)) errors.push(`duplicate prompt: ${q.prompt}`); prompts.add(p);
    if (ri === 1 || ri === 2) { // plot + emoji rounds: answer must be the movie, clue must not contain the title
      if (q.movie && q.answer !== q.movie) warnings.push(`${q.id}: answer != movie`);
      if (q.movie && ri === 1 && q.prompt.toLowerCase().includes(q.movie.toLowerCase())) errors.push(`${q.id}: plot clue contains the movie title`);
    }
  });
  console.log(`Round ${ri + 1}: ${qs.length} questions (easy ${byDiff.easy}, medium ${byDiff.medium}, hard ${byDiff.hard})`);
  if (qs.length < 48) warnings.push(`Round ${ri + 1} has only ${qs.length} questions; 60 recommended for good variety`);
});
warnings.forEach(w => console.log('WARN:', w));
if (errors.length) { errors.forEach(e => console.error('ERROR:', e)); process.exit(1); }
console.log(`OK: ${ids.size} questions, no duplicates, format valid.`);
