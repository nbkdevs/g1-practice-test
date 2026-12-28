"""g1-practice-test: build and score Ontario G1-style practice tests."""
from .core import (  # noqa: F401
    PASS_MARK, QUESTIONS, SIGNS, build_set, by_section, format_result,
    get_question, score_set, shuffle_choices, sign_svg, topics,
)

__version__ = "1.0.0"
