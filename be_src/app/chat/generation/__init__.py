"""Answer generation: a streamed model answer, with an extractive fallback.

`generate()` is an async generator of (event, payload) pairs — `delta`
chunks then one `done` with the model label. The stream shape is the
same whether a model is configured or not, so nothing upstream branches.
Which model answers (Anthropic or OpenAI) is `providers.py`'s business.
"""
from __future__ import annotations

import logging

from collections.abc import AsyncIterator
from typing import Any

from ...content.repository import BIO, by_id
from ..prompts import SYSTEM_PROMPT, build_context, user_message
from . import providers

log = logging.getLogger(__name__)

CHAT_MAX_TOKENS = 4000  # a safety net, not the length spec: the model never sees this number,
# the API just cuts the reply off there, mid-sentence. Length is the prompt's job. History:
# 300 cut a five-sentence Korean answer on the first day in production; 800 held while the
# prompt asked for 2-4 sentences; 4000 (2026-10-28) leaves room for multi-paragraph Korean
# answers (~2× the tokens of English) plus the thinking 2026 models spend from the same cap.
# Worst case ≈ $0.04 an answer on a $10/MTok-output model.

Event = tuple[str, dict]


def extractive_answer(retrieved: list[dict]) -> str:
    """Answer composed from the sources alone — used when no model is available."""
    projects = [r for r in retrieved if r["kind"] != "bio"]
    bio_hit = next((r for r in retrieved if r["kind"] == "bio"), None)
    if bio_hit and (not projects or bio_hit["score"] >= projects[0]["score"]):
        return BIO["summary"]
    if not projects:
        return (
            "I'm not sure that's covered here — try asking about my machine-learning, "
            "typography, or interface work."
        )
    top = by_id(projects[0]["id"])  # None only if the index is ahead of corpus.json
    summary = f" — {top['summary']}" if top else ""
    also = [r["title"] for r in projects[1:]]
    return f"Closest in my work is {projects[0]['title']}{summary}" + (
        f" Related: {', '.join(also)}." if also else ""
    )


async def generate(
    question: str,
    retrieved: list[dict],
    history: list[dict],
    *,
    topic: str | None = None,
    system: str = SYSTEM_PROMPT,
) -> AsyncIterator[Event]:
    """Yield ("delta", {text}) chunks, then ("done", {model, input_tokens?, output_tokens?}) —
    the token usage is present only when a model actually answered.
    `system` is the production prompt unless an experiment (scripts/judge_answers.py)
    swaps in a variant."""
    target = providers.answerer()
    if not target.available:
        yield "delta", {"text": extractive_answer(retrieved)}
        yield "done", {"model": "retrieval-only (no model configured)"}
        return

    messages: list[Any] = history + [  # {"role", "content"} dicts, valid for both providers
        {"role": "user", "content": user_message(question, build_context(retrieved), topic=topic)}
    ]
    usage: tuple[Any, Any] = (None, None)
    try:
        async for kind, value in providers.stream(target, system, messages, CHAT_MAX_TOKENS):
            if kind == "text":
                yield "delta", {"text": value}
            else:
                usage = value
        yield "done", {"model": target.label, "input_tokens": usage[0], "output_tokens": usage[1]}
    except Exception as e:  # noqa: BLE001 — the answer must still stream
        # graceful degrade: same stream shape, extractive answer. Say why in the
        # log: a wrong key (401), an empty credit balance (400), a retired
        # model id (404) all look identical to the client otherwise.
        log.warning("generation via %s failed, extractive fallback: %s: %s",
                    target.label, type(e).__name__, str(e)[:300])
        yield "delta", {"text": extractive_answer(retrieved)}
        yield "done", {"model": "retrieval-only (model unavailable)"}
