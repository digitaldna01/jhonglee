"""chat.generation.providers — which model answers, which rewrites, and the stream shape above them."""
from __future__ import annotations

import asyncio

from app.chat import generation
from app.chat.generation import providers
from app.chat.generation.providers import Target
from app.core.config import Settings, get_settings


def _keys(monkeypatch, anthropic="", openai=""):
    monkeypatch.setattr(get_settings(), "anthropic_api_key", anthropic)
    monkeypatch.setattr(get_settings(), "openai_api_key", openai)


def test_a_target_needs_its_own_providers_key_and_a_model(monkeypatch):
    _keys(monkeypatch, anthropic="a")
    assert Target("anthropic", "claude-haiku-4-5").available
    assert Target("anthropic", "claude-haiku-4-5").label == "claude-haiku-4-5"
    assert not Target("openai", "gpt-x").available  # the anthropic key doesn't count for openai
    _keys(monkeypatch, openai="o")
    assert not Target("openai", "").available  # no default model for openai
    assert Target("openai", "gpt-x").available and Target("openai", "gpt-x").label == "openai:gpt-x"


def _settings(monkeypatch, **env) -> Settings:
    for k in ("CHAT_PROVIDER", "CHAT_MODEL", "CHAT_EFFORT", "REWRITE_PROVIDER", "REWRITE_MODEL", "REWRITE_EFFORT"):
        monkeypatch.setenv(k, env.get(k, ""))  # an empty line in .env (`CHAT_MODEL=`) arrives as ""
    return Settings()


def test_defaults_keep_production_on_haiku_for_both_roles(monkeypatch):
    s = _settings(monkeypatch)
    assert (s.chat_provider, s.chat_model, s.chat_effort) == ("anthropic", "claude-haiku-4-5", "")
    assert (s.rewrite_provider, s.rewrite_model, s.rewrite_effort) == ("anthropic", "claude-haiku-4-5", "")


def test_the_rewriter_inherits_the_answerer_only_within_a_provider(monkeypatch):
    s = _settings(monkeypatch, CHAT_PROVIDER="openai", CHAT_MODEL="gpt-big", CHAT_EFFORT="low")
    assert (s.rewrite_provider, s.rewrite_model, s.rewrite_effort) == ("openai", "gpt-big", "low")
    s = _settings(monkeypatch, CHAT_PROVIDER="openai", CHAT_MODEL="gpt-big", REWRITE_PROVIDER="anthropic")
    assert (s.rewrite_model, s.rewrite_effort) == ("", "")  # a gpt id means nothing to anthropic
    s = _settings(monkeypatch, CHAT_MODEL="claude-sonnet-x", REWRITE_MODEL="claude-haiku-x", REWRITE_EFFORT="low")
    assert (s.chat_model, s.rewrite_model, s.rewrite_effort) == ("claude-sonnet-x", "claude-haiku-x", "low")


def test_effort_is_sent_only_when_set_in_each_providers_shape():
    a = providers._anthropic_args(Target("anthropic", "m"), "sys", [], 800)
    assert "output_config" not in a  # Haiku 4.5 rejects effort
    assert providers._anthropic_args(Target("anthropic", "m", "low"), "sys", [], 800)["output_config"] == {"effort": "low"}
    o = providers._openai_args(Target("openai", "m"), "sys", [{"role": "user", "content": "hi"}], 800)
    assert o["store"] is False and o["instructions"] == "sys" and o["max_output_tokens"] == 800
    assert "reasoning" not in o
    assert providers._openai_args(Target("openai", "m", "none"), "sys", [], 800)["reasoning"] == {"effort": "none"}


def _answer(monkeypatch, fake_stream) -> list[tuple[str, dict]]:
    _keys(monkeypatch, openai="o")
    monkeypatch.setattr(providers, "answerer", lambda: Target("openai", "gpt-x"))
    monkeypatch.setattr(providers, "stream", fake_stream)
    retrieved = [{"id": "bio", "kind": "bio", "title": "About", "score": 1.0}]

    async def run():
        return [e async for e in generation.generate("Who are you?", retrieved, [])]

    return asyncio.run(run())


def test_generate_streams_the_answerer_and_reports_usage(monkeypatch):
    async def fake_stream(target, system, messages, max_tokens):
        assert target.model == "gpt-x" and messages[-1]["role"] == "user"
        assert max_tokens == generation.CHAT_MAX_TOKENS
        yield "text", "Hi, "
        yield "text", "I'm Jae Hong."
        yield "usage", (120, 7)

    events = _answer(monkeypatch, fake_stream)
    assert "".join(p["text"] for e, p in events if e == "delta") == "Hi, I'm Jae Hong."
    assert events[-1] == ("done", {"model": "openai:gpt-x", "input_tokens": 120, "output_tokens": 7})


def test_a_failing_provider_degrades_to_the_extractive_answer(monkeypatch):
    async def broken(target, system, messages, max_tokens):
        raise RuntimeError("401")
        yield  # pragma: no cover — makes this an async generator

    events = _answer(monkeypatch, broken)
    assert events[-1] == ("done", {"model": "retrieval-only (model unavailable)"})
