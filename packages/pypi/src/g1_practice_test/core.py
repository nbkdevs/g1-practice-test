"""Core logic for G1-style practice tests.

Builds a test from an original bank of 120 questions (60 road signs, 60 rules of the
road), shuffles answer choices, and scores each section against the 80% pass mark.
"""
from __future__ import annotations

import json
import math
import random
from importlib import resources
from typing import Dict, Iterable, List, Optional, Sequence, Union

PASS_MARK = 0.8

_DATA = json.loads(resources.files(__package__).joinpath("questions.json").read_text(encoding="utf-8"))
QUESTIONS: List[dict] = _DATA["questions"]
SIGNS: Dict[str, dict] = _DATA["signs"]


def by_section(section: str) -> List[dict]:
    """All questions in ``'signs'`` or ``'rules'``."""
    return [q for q in QUESTIONS if q["section"] == section]


def topics(section: Optional[str] = None) -> List[str]:
    """Topic names, optionally limited to one section."""
    out: List[str] = []
    for q in QUESTIONS:
        if (section is None or q["section"] == section) and q["topic"] not in out:
            out.append(q["topic"])
    return out


def get_question(qid: str) -> Optional[dict]:
    return next((q for q in QUESTIONS if q["id"] == qid), None)


def sign_svg(sign_id: str, size: int = 120) -> str:
    """SVG markup for a sign drawing, or an empty string if the id is unknown."""
    s = SIGNS.get(sign_id)
    if not s:
        return ""
    return s["svg"].replace('width="120" height="120"', f'width="{size}" height="{size}"')


def shuffle_choices(q: dict, rng: random.Random) -> dict:
    """Copy of a question with its choices shuffled and the answer index updated."""
    order = list(range(len(q["choices"])))
    rng.shuffle(order)
    out = dict(q)
    out["choices"] = [q["choices"][i] for i in order]
    out["answer"] = order.index(q["answer"])
    return out


def _pick_spread(pool: Sequence[dict], n: int, rng: random.Random) -> List[dict]:
    """Pick n questions, rotating through topics so no topic dominates."""
    shuffled = list(pool)
    rng.shuffle(shuffled)
    groups: Dict[str, List[dict]] = {}
    for q in shuffled:
        groups.setdefault(q["topic"], []).append(q)
    keys = list(groups)
    rng.shuffle(keys)
    out: List[dict] = []
    while len(out) < n:
        added = False
        for k in keys:
            if groups[k] and len(out) < n:
                out.append(groups[k].pop())
                added = True
        if not added:
            break
    rng.shuffle(out)
    return out


def build_set(mode: str = "full", count: Optional[int] = None, seed: Optional[int] = None) -> List[dict]:
    """Build a practice test.

    mode ``'full'`` gives 20 sign + 20 rules questions by default, ``'signs'`` or
    ``'rules'`` gives 20 from that section. ``seed`` makes the set reproducible.
    """
    if mode not in ("full", "signs", "rules"):
        raise ValueError("mode must be 'full', 'signs' or 'rules'")
    rng = random.Random(seed)
    if mode in ("signs", "rules"):
        picked = _pick_spread(by_section(mode), count or 20, rng)
    else:
        total = count or 40
        half = round(total / 2)
        picked = _pick_spread(by_section("signs"), half, rng) + _pick_spread(by_section("rules"), total - half, rng)
    return [shuffle_choices(q, rng) for q in picked]


def _pct(c: int, t: int) -> Optional[float]:
    return round(c / t * 1000) / 10 if t else None


def score_set(
    question_set: Sequence[dict],
    answers: Union[Sequence[Optional[int]], Dict[str, Optional[int]]],
    pass_mark: float = PASS_MARK,
) -> dict:
    """Score a test.

    ``answers`` is a list of chosen indexes aligned with the set (``None`` = skipped)
    or a dict mapping question id to chosen index. Returns totals, section scores,
    pass/fail against the pass mark, weak topics and missed questions.
    """
    if isinstance(answers, dict):
        answers = [answers.get(q["id"]) for q in question_set]
    answers = list(answers) + [None] * (len(question_set) - len(answers))
    sec = {"signs": {"correct": 0, "total": 0}, "rules": {"correct": 0, "total": 0}}
    tstats: Dict[str, dict] = {}
    misses = []
    for i, q in enumerate(question_set):
        ok = answers[i] == q["answer"]
        sec[q["section"]]["total"] += 1
        if ok:
            sec[q["section"]]["correct"] += 1
        ts = tstats.setdefault(q["topic"], {"topic": q["topic"], "section": q["section"], "correct": 0, "total": 0})
        ts["total"] += 1
        if ok:
            ts["correct"] += 1
        else:
            misses.append({"index": i, "id": q["id"], "chosen": answers[i]})
    total = len(question_set)
    correct = sec["signs"]["correct"] + sec["rules"]["correct"]
    sections = {}
    for k, s in sec.items():
        needed = math.ceil(s["total"] * pass_mark - 1e-9)
        sections[k] = {
            "correct": s["correct"], "total": s["total"], "percent": _pct(s["correct"], s["total"]),
            "needed": needed, "at_pass_mark": (s["correct"] >= needed) if s["total"] else None,
        }
    weak = [dict(t, missed=t["total"] - t["correct"]) for t in tstats.values() if t["correct"] < t["total"]]
    weak.sort(key=lambda t: (-t["missed"], t["correct"] / t["total"]))
    needed = math.ceil(total * pass_mark - 1e-9)
    return {
        "correct": correct, "total": total, "percent": _pct(correct, total) or 0.0,
        "pass_mark": pass_mark * 100, "needed": needed, "passed": correct >= needed,
        "sections": sections, "weak_topics": weak, "misses": misses,
    }


def format_result(result: dict) -> str:
    """Plain-text score report."""
    lines = []

    def row(label: str, s: dict) -> None:
        if s["total"]:
            mark = "at or above 80%" if s["at_pass_mark"] else "below 80%"
            lines.append(f"{label:<20}{str(s['correct']) + ' / ' + str(s['total']):<10}{s['percent']}%  {mark}")

    row("Road signs", result["sections"]["signs"])
    row("Rules of the road", result["sections"]["rules"])
    verdict = "PASS (80% mark)" if result["passed"] else "BELOW 80%"
    lines.append(f"{'Total':<20}{str(result['correct']) + ' / ' + str(result['total']):<10}{result['percent']}%  {verdict}")
    if result["weak_topics"]:
        lines += ["", "Topics to review:"]
        lines += [f"  - {t['topic']}: {t['correct']} / {t['total']}" for t in result["weak_topics"]]
    return "\n".join(lines)
