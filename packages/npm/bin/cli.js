#!/usr/bin/env node
'use strict';
const g1 = require('../lib/index.js');
const readline = require('node:readline');
const fs = require('node:fs');

const HELP = `g1-practice-test: Ontario G1-style practice tests from the terminal

Usage:
  g1-practice-test                     interactive 40-question test (20 signs + 20 rules)
  g1-practice-test --mode signs        20 road sign questions
  g1-practice-test --mode rules        20 rules of the road questions
  g1-practice-test --count 10          shorter set (full mode splits it between sections)
  g1-practice-test --seed 42           reproducible question order
  g1-practice-test --print             print the question set with answers and explanations
  g1-practice-test --json              print the question set as JSON (answers included)
  g1-practice-test --score answers.json  score {"questionId": choiceIndex} or [choiceIndex,...]
                                       against the set made with the same --mode/--count/--seed
  g1-practice-test --list              list topics and question counts
  g1-practice-test --help

Answers in interactive mode: A-D (or 1-4), S to skip, Q to quit and score.
Study aid only. Not affiliated with the MTO, DriveTest or ServiceOntario.`;

function parse(argv) {
  const o = { mode: 'full' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--mode') o.mode = argv[++i];
    else if (a === '--count') o.count = Number(argv[++i]);
    else if (a === '--seed') o.seed = Number(argv[++i]);
    else if (a === '--print') o.print = true;
    else if (a === '--json') o.json = true;
    else if (a === '--list') o.list = true;
    else if (a === '--score') o.score = argv[++i];
    else if (a === '--help' || a === '-h') o.help = true;
    else { console.error('Unknown option: ' + a); process.exit(2); }
  }
  if (!['full', 'signs', 'rules'].includes(o.mode)) { console.error('--mode must be full, signs or rules'); process.exit(2); }
  if (o.count != null && !(o.count >= 2 && o.count <= 120)) { console.error('--count must be between 2 and 120'); process.exit(2); }
  return o;
}

const LETTERS = ['A', 'B', 'C', 'D'];

function printSet(set, withAnswers) {
  set.forEach((q, i) => {
    console.log((i + 1) + '. [' + (q.section === 'signs' ? 'Signs' : 'Rules') + ' · ' + q.topic + '] ' + q.prompt + (q.sign ? ' (sign: ' + g1.SIGNS[q.sign].name + ')' : ''));
    q.choices.forEach((c, k) => console.log('   ' + LETTERS[k] + '. ' + c));
    if (withAnswers) console.log('   Answer: ' + LETTERS[q.answer] + '. ' + q.choices[q.answer] + '\n   Why: ' + q.explanation);
    console.log('');
  });
}

async function interactive(set) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const ask = (p) => new Promise(res => rl.question(p, res));
  const answers = [];
  console.log('G1 practice test: ' + set.length + ' questions. Type A-D, S to skip, Q to finish.\n');
  for (let i = 0; i < set.length; i++) {
    const q = set[i];
    console.log('Question ' + (i + 1) + ' of ' + set.length + '  [' + (q.section === 'signs' ? 'Road signs' : 'Rules of the road') + ']');
    if (q.sign) console.log('Sign shown: [ ' + g1.SIGNS[q.sign].name + ' ]  (drawing shown in the web app)');
    console.log(q.prompt);
    q.choices.forEach((c, k) => console.log('  ' + LETTERS[k] + '. ' + c));
    let k = null, quit = false;
    for (;;) {
      const raw = (await ask('Your answer: ')).trim().toUpperCase();
      if (raw === 'Q') { quit = true; break; }
      if (raw === 'S' || raw === '') break;
      if (LETTERS.includes(raw)) { k = LETTERS.indexOf(raw); break; }
      if (/^[1-4]$/.test(raw)) { k = Number(raw) - 1; break; }
      console.log('Please type A, B, C, D, S or Q.');
    }
    if (quit) break;
    answers.push(k);
    if (k === q.answer) console.log('Correct. ' + q.explanation + '\n');
    else console.log('The answer is ' + LETTERS[q.answer] + '. ' + q.choices[q.answer] + '. ' + q.explanation + '\n');
  }
  rl.close();
  while (answers.length < set.length) answers.push(null);
  const r = g1.scoreSet(set, answers);
  console.log('\nResults\n' + g1.formatResult(r));
  if (r.misses.length) {
    console.log('\nMissed questions:');
    for (const m of r.misses) { const q = set[m.index]; console.log('  ' + (m.index + 1) + '. ' + q.prompt + '\n     Correct: ' + q.choices[q.answer]); }
  }
}

async function main() {
  const o = parse(process.argv.slice(2));
  if (o.help) return console.log(HELP);
  if (o.list) {
    for (const s of ['signs', 'rules']) {
      console.log(s === 'signs' ? 'Road signs' : 'Rules of the road');
      for (const t of g1.topics(s)) console.log('  ' + t + ': ' + g1.listQuestions({ topic: t }).length);
    }
    console.log('Total: ' + g1.QUESTIONS.length + ' questions');
    return;
  }
  const set = g1.buildSet({ mode: o.mode, count: o.count, seed: o.seed });
  if (o.json) return console.log(JSON.stringify(set, null, 2));
  if (o.print) return printSet(set, true);
  if (o.score) {
    const given = JSON.parse(fs.readFileSync(o.score, 'utf8'));
    const r = g1.scoreAnswers(set, given);
    return console.log(g1.formatResult(r));
  }
  if (!process.stdin.isTTY) { printSet(set, false); console.log('Run in a terminal to take the test interactively, or use --print / --json.'); return; }
  await interactive(set);
}
main().catch(e => { console.error(e.message); process.exit(1); });
