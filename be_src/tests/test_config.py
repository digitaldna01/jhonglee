"""core.config — compose hands the app the whole .env, so an empty line must mean "default"."""
from app.core.config import Settings


def test_an_empty_value_means_the_default(monkeypatch):
    for k in ("CHAT_RATE_PER_MINUTE", "CHAT_RATE_PER_DAY", "CHAT_RATE_GLOBAL_PER_DAY", "CHAT_HISTORY_TTL_DAYS", "EMBED_MODEL"):
        monkeypatch.setenv(k, "")  # `CHAT_RATE_PER_MINUTE=` in .env — int("") used to crash the backend
    s = Settings()
    assert (s.chat_rate_per_minute, s.chat_rate_per_day, s.chat_rate_global_per_day) == (15, 100, 500)
    assert s.chat_history_ttl_days == 7
    assert s.embed_model == "Xenova/paraphrase-multilingual-MiniLM-L12-v2-q8"


def test_a_set_value_wins(monkeypatch):
    monkeypatch.setenv("CHAT_RATE_GLOBAL_PER_DAY", "300")
    assert Settings().chat_rate_global_per_day == 300


def test_an_empty_rerank_model_turns_the_reranker_off(monkeypatch):
    monkeypatch.setenv("RERANK_MODEL", "")  # the one knob where empty is a choice, not "unset"
    assert Settings().rerank_model == ""
    monkeypatch.delenv("RERANK_MODEL")
    assert Settings().rerank_model == "Xenova/ms-marco-MiniLM-L-6-v2"
