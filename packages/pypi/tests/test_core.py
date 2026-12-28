import json

import pytest

from g1_practice_test import core
from g1_practice_test.cli import main


def test_bank_shape():
    assert len(core.QUESTIONS) == 120
    assert len(core.by_section("signs")) == 60
    assert len(core.by_section("rules")) == 60
    ids = set()
    for q in core.QUESTIONS:
        assert q["id"] not in ids
        ids.add(q["id"])
        assert len(q["choices"]) == 4 and len(set(q["choices"])) == 4
        assert 0 <= q["answer"] <= 3
        assert len(q["explanation"]) > 20
        if q["section"] == "signs":
            assert q["sign"] in core.SIGNS


def test_full_set_split_and_unique():
    for seed in range(25):
        s = core.build_set(seed=seed)
        assert len(s) == 40
        assert sum(q["section"] == "signs" for q in s) == 20
        assert len({q["id"] for q in s}) == 40


def test_seed_reproducible_and_answer_text_preserved():
    a, b = core.build_set(seed=7), core.build_set(seed=7)
    assert a == b
    for q in a:
        orig = core.get_question(q["id"])
        assert q["choices"][q["answer"]] == orig["choices"][orig["answer"]]


def test_modes_and_bad_mode():
    assert all(q["section"] == "rules" for q in core.build_set("rules", 10, 1))
    assert len(core.build_set("signs", seed=1)) == 20
    with pytest.raises(ValueError):
        core.build_set("nope")


def test_scoring_pass_mark():
    s = core.build_set(seed=11)
    r = core.score_set(s, [q["answer"] for q in s])
    assert r["correct"] == 40 and r["passed"] and r["needed"] == 32
    ms = mr = 0
    ans = []
    for q in s:
        if q["section"] == "signs" and ms < 4:
            ms += 1; ans.append((q["answer"] + 1) % 4)
        elif q["section"] == "rules" and mr < 4:
            mr += 1; ans.append((q["answer"] + 1) % 4)
        else:
            ans.append(q["answer"])
    r = core.score_set(s, ans)
    assert r["correct"] == 32 and r["passed"]
    assert r["sections"]["signs"]["correct"] == 16
    i = next(k for k, q in enumerate(s) if ans[k] == q["answer"])
    ans[i] = None
    r2 = core.score_set(s, ans)
    assert r2["correct"] == 31 and not r2["passed"] and len(r2["misses"]) == 9
    assert r2["weak_topics"]


def test_score_with_id_map():
    s = core.build_set(seed=5)
    assert core.score_set(s, {q["id"]: q["answer"] for q in s})["correct"] == 40


def test_sign_svg():
    assert core.sign_svg("stop", 64).startswith("<svg")
    assert 'width="64"' in core.sign_svg("stop", 64)
    assert core.sign_svg("nope") == ""


def test_cli_json_and_list(capsys):
    assert main(["--seed", "3", "--json"]) == 0
    assert len(json.loads(capsys.readouterr().out)) == 40
    assert main(["--list"]) == 0
    assert "Total: 120 questions" in capsys.readouterr().out
