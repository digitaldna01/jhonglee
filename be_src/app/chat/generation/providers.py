"""The model call behind one interface — Anthropic or OpenAI, per role.

Two roles call a model, configured separately because they want different
models: the *answerer* (CHAT_PROVIDER / CHAT_MODEL / CHAT_EFFORT) writes the
reply visitors read; the *rewriter* (REWRITE_*, defaulting to the answerer's)
turns a follow-up or Korean question into one English search line — a small,
latency-bound job for a small model. Everything above this module is
provider-blind: messages are plain {"role", "content": str} dicts, the system
prompt is a string, and failures surface as exceptions for the caller to degrade.

  stream(target, system, messages, max_tokens)   → ("text", str)… then ("usage", (in, out))
  complete(target, system, messages, max_tokens) → the whole reply as one string
"""
from __future__ import annotations

from collections.abc import AsyncIterator
from dataclasses import dataclass
from typing import Any

from ...core.config import get_settings

PROVIDERS = ("anthropic", "openai")


@dataclass(frozen=True)
class Target:
    provider: str
    model: str
    effort: str = ""  # "" = the model's default; Haiku 4.5 rejects any effort

    @property
    def available(self) -> bool:
        """Its provider's key is set and a model is named."""
        s = get_settings()
        key = {"anthropic": s.anthropic_api_key, "openai": s.openai_api_key}.get(self.provider, "")
        return bool(key and self.model)

    @property
    def label(self) -> str:
        """What chat_logs and the `done` event record as the model."""
        return self.model if self.provider == "anthropic" else f"{self.provider}:{self.model}"


def answerer() -> Target:
    s = get_settings()
    return Target(s.chat_provider, s.chat_model, s.chat_effort)


def rewriter() -> Target:
    s = get_settings()
    return Target(s.rewrite_provider, s.rewrite_model, s.rewrite_effort)


async def stream(t: Target, system: str, messages: list[Any], max_tokens: int) -> AsyncIterator[tuple[str, Any]]:
    impl = _openai_stream if t.provider == "openai" else _anthropic_stream
    async for item in impl(t, system, messages, max_tokens):
        yield item


async def complete(t: Target, system: str, messages: list[Any], max_tokens: int, *, timeout: float) -> str:
    impl = _openai_complete if t.provider == "openai" else _anthropic_complete
    return await impl(t, system, messages, max_tokens, timeout)


# ── Anthropic (Messages API) ───────────────────────────────────────────────
# Claude 4.6+ models think adaptively by default and count that thinking
# against max_tokens; effort ("low" for chat) is what keeps it short.

def _anthropic_client(**kw: Any) -> Any:
    import anthropic

    return anthropic.AsyncAnthropic(api_key=get_settings().anthropic_api_key, **kw)


def _anthropic_args(t: Target, system: str, messages: list[Any], max_tokens: int) -> dict[str, Any]:
    args: dict[str, Any] = {"model": t.model, "max_tokens": max_tokens, "system": system, "messages": messages}
    if t.effort:
        args["output_config"] = {"effort": t.effort}
    return args


async def _anthropic_stream(t: Target, system: str, messages: list[Any], max_tokens: int) -> AsyncIterator[tuple[str, Any]]:
    async with _anthropic_client().messages.stream(**_anthropic_args(t, system, messages, max_tokens)) as s:
        async for text in s.text_stream:
            yield "text", text
        usage = (await s.get_final_message()).usage
    yield "usage", (usage.input_tokens, usage.output_tokens)


async def _anthropic_complete(t: Target, system: str, messages: list[Any], max_tokens: int, timeout: float) -> str:
    response = await _anthropic_client(timeout=timeout, max_retries=1).messages.create(
        **_anthropic_args(t, system, messages, max_tokens)
    )
    return "".join(block.text for block in response.content if block.type == "text")


# ── OpenAI (Responses API) ─────────────────────────────────────────────────
# store=False: visitors' questions are not kept on OpenAI's side (the Responses
# API stores by default). Reasoning tokens count against max_output_tokens, so
# effort stays low ("none"/"low") for chat.

def _openai_client(**kw: Any) -> Any:
    import openai

    return openai.AsyncOpenAI(api_key=get_settings().openai_api_key, **kw)


def _openai_args(t: Target, system: str, messages: list[Any], max_tokens: int) -> dict[str, Any]:
    args: dict[str, Any] = {
        "model": t.model,
        "instructions": system,
        "input": messages,
        "max_output_tokens": max_tokens,
        "store": False,
    }
    if t.effort:
        args["reasoning"] = {"effort": t.effort}
    return args


async def _openai_stream(t: Target, system: str, messages: list[Any], max_tokens: int) -> AsyncIterator[tuple[str, Any]]:
    async with _openai_client().responses.stream(**_openai_args(t, system, messages, max_tokens)) as s:
        async for event in s:
            if event.type == "response.output_text.delta":
                yield "text", event.delta
        usage = (await s.get_final_response()).usage
    yield "usage", ((usage.input_tokens, usage.output_tokens) if usage else (None, None))


async def _openai_complete(t: Target, system: str, messages: list[Any], max_tokens: int, timeout: float) -> str:
    response = await _openai_client(timeout=timeout, max_retries=1).responses.create(
        **_openai_args(t, system, messages, max_tokens)
    )
    return response.output_text
