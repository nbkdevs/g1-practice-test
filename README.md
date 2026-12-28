# G1 Practice Test

A free Ontario G1-style practice test you can take in the browser or from the terminal. Each full test builds 40 questions, 20 on road signs and 20 on the rules of the road, from an original bank of 120 questions (60 signs, 60 rules). Every answer comes with a short explanation, and results show your road signs, rules and total scores next to the 80% mark, plus the topics to review.

For more practice tests and study guides, visit [G1 practice test](https://practiceg1test.com/).

## Try it

Open `web/index.html` in a browser. No install, no sign-up, works offline.

- **Full practice test**: 40 questions, 20 signs + 20 rules, spread across topics.
- **Road signs only** or **Rules only**: 20 questions.
- Instant feedback and explanation after each answer; keyboard shortcuts A–D and Enter.
- Results: section scores against 80%, weakest topics, review of every miss, and "retry missed questions".
- Recent results are saved in your browser.

## Packages

| Package | Folder | What it does |
|---|---|---|
| npm `g1-practice-test` | `packages/npm` | Library + CLI: `buildSet`, `scoreSet`, `scoreAnswers`, sign drawings, terminal quiz |
| PyPI `g1-practice-test` | `packages/pypi` | Same API in Python: `build_set`, `score_set`, `format_result`, CLI `g1-practice-test` |

```js
const g1 = require('g1-practice-test');
const test = g1.buildSet({ mode: 'full', seed: 42 });      // 40 questions, reproducible
const result = g1.scoreSet(test, test.map(q => q.answer)); // all correct
console.log(g1.formatResult(result));
```

```python
from g1_practice_test import build_set, score_set, format_result
test = build_set(mode="signs", seed=42)
print(format_result(score_set(test, [q["answer"] for q in test])))
```

CLI: `g1-practice-test` (interactive), `--mode signs|rules`, `--count N`, `--seed N`, `--print`, `--json`, `--score answers.json`, `--list`.

## How scoring works

DriveTest asks for a total score of at least 80% on the knowledge test. The practice test marks a result as "at or above the 80% pass mark" when correct answers reach ceil(total × 0.8), for example 32 of 40 or 16 of 20, and shows each section against the same mark so learners can see which half needs work. Questions are spread across topics so one topic does not dominate a test. Seeds use a small deterministic generator so a test can be rebuilt exactly.

## Content

All questions, explanations and sign drawings are original and written for this project. They are based on general Ontario driving rules and are not copied from MTO, DriveTest or any test bank.

## Other study tools

- [Ontario Road Signs Trainer](https://github.com/nbkdevs/ontario-road-signs-trainer): flashcards and spaced-repetition sign reviews
- [G1 Rules of the Road Drill](https://github.com/nbkdevs/g1-rules-drill): topic drills with mastery tracking
- [G1 Mock Exam Simulator](https://github.com/nbkdevs/g1-mock-exam): timed mock exam, answers at the end
- [G1 Study Planner](https://github.com/nbkdevs/g1-study-planner): day-by-day study plan

## Disclaimer

Study aid only. Not affiliated with, or endorsed by, the Ministry of Transportation of Ontario (MTO), DriveTest or ServiceOntario.

## License

MIT
