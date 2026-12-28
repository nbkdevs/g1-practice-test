# g1-practice-test

Build and score Ontario G1-style practice tests in Python. Each full test has 40 questions, 20 on road signs and 20 on the rules of the road, drawn from an original bank of 120 questions. Results give road signs, rules and total scores against the 80% mark, weak topics and missed questions.

More practice: [G1 practice test](https://practiceg1test.com/).

## Install

```bash
pip install g1-practice-test
```

## Library

```python
from g1_practice_test import build_set, score_set, format_result, topics

test = build_set(mode="full", seed=42)        # 'full' | 'signs' | 'rules', optional count
answers = [q["answer"] for q in test]
result = score_set(test, answers)

print(result["sections"]["signs"])   # {'correct', 'total', 'percent', 'needed', 'at_pass_mark'}
print(result["passed"], result["weak_topics"], result["misses"])
print(format_result(result))

score_set(test, {"s01": 2, "r04": 0})        # answers keyed by question id
```

## CLI

```bash
g1-practice-test                      # interactive 40-question test
g1-practice-test --mode rules         # 20 rules of the road questions
g1-practice-test --seed 42 --print    # print a reproducible test with answers
g1-practice-test --seed 42 --score answers.json
g1-practice-test --list               # topics and question counts
```

## Scoring

A result is marked at or above the pass mark when correct answers reach ceil(total × 0.8), matching the 80% total DriveTest asks for. Questions are spread across topics, and a seed rebuilds the same test.

## Links

- Source and web app: https://github.com/nbkdevs/g1-practice-test
- Companion: [G1 Rules of the Road Drill](https://github.com/nbkdevs/g1-rules-drill)

Study aid only. Not affiliated with, or endorsed by, the MTO, DriveTest or ServiceOntario. Questions and sign drawings are original.

MIT License.
