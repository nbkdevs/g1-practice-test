# g1-practice-test

Build and score Ontario G1-style practice tests in Node.js. Each full test has 40 questions, 20 on road signs and 20 on the rules of the road, drawn from an original bank of 120 questions. Results give road signs, rules and total scores against the 80% mark, weak topics and missed questions.

More practice: [G1 practice test](https://practiceg1test.com/).

## Install

```bash
npm install g1-practice-test
```

## Library

```js
const g1 = require('g1-practice-test');

const test = g1.buildSet({ mode: 'full', seed: 42 });   // 'full' | 'signs' | 'rules', optional count
const answers = test.map((q, i) => (i % 7 === 0 ? null : q.answer));
const result = g1.scoreSet(test, answers);

console.log(result.sections.signs);  // { correct, total, percent, needed, atPassMark }
console.log(result.passed, result.weakTopics, result.misses);
console.log(g1.formatResult(result));

g1.scoreAnswers(test, { s01: 2, r04: 0 });  // answers keyed by question id
g1.listQuestions({ section: 'rules', topic: 'Parking' });
g1.signSvg('stop', 64);                     // original simplified sign drawing (SVG)
```

TypeScript declarations are included.

## CLI

```bash
npx g1-practice-test                    # interactive 40-question test
npx g1-practice-test --mode signs       # 20 road sign questions
npx g1-practice-test --seed 42 --print  # print a reproducible test with answers
npx g1-practice-test --seed 42 --score answers.json
npx g1-practice-test --list             # topics and question counts
```

## Scoring

A result is marked at or above the pass mark when correct answers reach ceil(total × 0.8), matching the 80% total DriveTest asks for. Questions are spread across topics, and a seed rebuilds the same test.

## Links

- Source and web app: https://github.com/nbkdevs/g1-practice-test
- Companion: [Ontario Road Signs Trainer](https://github.com/nbkdevs/ontario-road-signs-trainer)

Study aid only. Not affiliated with, or endorsed by, the MTO, DriveTest or ServiceOntario. Questions and sign drawings are original.

MIT License.
