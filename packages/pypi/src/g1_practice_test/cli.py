"""Command-line G1 practice test."""
from __future__ import annotations

import argparse
import json
import sys

from . import core

LETTERS = "ABCD"


def _print_set(qs, answers=False):
    for i, q in enumerate(qs, 1):
        label = "Signs" if q["section"] == "signs" else "Rules"
        sign = f" (sign: {core.SIGNS[q['sign']]['name']})" if q.get("sign") else ""
        print(f"{i}. [{label} · {q['topic']}] {q['prompt']}{sign}")
        for k, c in enumerate(q["choices"]):
            print(f"   {LETTERS[k]}. {c}")
        if answers:
            print(f"   Answer: {LETTERS[q['answer']]}. {q['choices'][q['answer']]}\n   Why: {q['explanation']}")
        print()


def _interactive(qs):
    answers = []
    print(f"G1 practice test: {len(qs)} questions. Type A-D, S to skip, Q to finish.\n")
    for i, q in enumerate(qs, 1):
        print(f"Question {i} of {len(qs)}  [{'Road signs' if q['section'] == 'signs' else 'Rules of the road'}]")
        if q.get("sign"):
            print(f"Sign shown: [ {core.SIGNS[q['sign']]['name']} ]  (drawing shown in the web app)")
        print(q["prompt"])
        for k, c in enumerate(q["choices"]):
            print(f"  {LETTERS[k]}. {c}")
        k = None
        while True:
            try:
                raw = input("Your answer: ").strip().upper()
            except EOFError:
                raw = "Q"
            if raw == "Q":
                answers += [None] * (len(qs) - len(answers))
                return answers
            if raw in ("S", ""):
                break
            if raw in LETTERS:
                k = LETTERS.index(raw)
                break
            if raw in "1234":
                k = int(raw) - 1
                break
            print("Please type A, B, C, D, S or Q.")
        answers.append(k)
        if k == q["answer"]:
            print("Correct. " + q["explanation"] + "\n")
        else:
            print(f"The answer is {LETTERS[q['answer']]}. {q['choices'][q['answer']]}. {q['explanation']}\n")
    return answers


def main(argv=None) -> int:
    p = argparse.ArgumentParser(prog="g1-practice-test", description="Ontario G1-style practice tests from the terminal.",
                                epilog="Study aid only. Not affiliated with the MTO, DriveTest or ServiceOntario.")
    p.add_argument("--mode", choices=["full", "signs", "rules"], default="full")
    p.add_argument("--count", type=int, help="number of questions (2-120)")
    p.add_argument("--seed", type=int, help="reproducible question order")
    p.add_argument("--print", action="store_true", dest="show", help="print the set with answers and explanations")
    p.add_argument("--json", action="store_true", help="print the set as JSON")
    p.add_argument("--score", metavar="ANSWERS.json", help="score answers ([index,...] or {id: index}) for the same --seed")
    p.add_argument("--list", action="store_true", help="list topics and question counts")
    a = p.parse_args(argv)
    if a.count is not None and not 2 <= a.count <= 120:
        p.error("--count must be between 2 and 120")
    if a.list:
        for s in ("signs", "rules"):
            print("Road signs" if s == "signs" else "Rules of the road")
            for t in core.topics(s):
                print(f"  {t}: {sum(1 for q in core.QUESTIONS if q['topic'] == t)}")
        print(f"Total: {len(core.QUESTIONS)} questions")
        return 0
    qs = core.build_set(a.mode, a.count, a.seed)
    if a.json:
        print(json.dumps(qs, indent=2, ensure_ascii=False))
    elif a.show:
        _print_set(qs, True)
    elif a.score:
        with open(a.score, encoding="utf-8") as f:
            given = json.load(f)
        print(core.format_result(core.score_set(qs, given)))
    elif not sys.stdin.isatty():
        _print_set(qs)
        print("Run in a terminal to take the test interactively, or use --print / --json.")
    else:
        answers = _interactive(qs)
        result = core.score_set(qs, answers)
        print("\nResults\n" + core.format_result(result))
        if result["misses"]:
            print("\nMissed questions:")
            for m in result["misses"]:
                q = qs[m["index"]]
                print(f"  {m['index'] + 1}. {q['prompt']}\n     Correct: {q['choices'][q['answer']]}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
