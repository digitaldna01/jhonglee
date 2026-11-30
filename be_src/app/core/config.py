"""App settings, env-driven. One place for every knob.

Compose hands the backend the whole .env (env_file), so every variable below
can be set there — locally in the .env next to the compose file, in production
through deploy.yml (Actions secrets + the BACKEND_ENV repository variable).
An empty value (`CHAT_RATE_PER_MINUTE=`) means the default, as if unset —
except RERANK_MODEL, where "" turns the reranker off.

  CORS_ORIGINS        comma-separated; only matters for cross-port local dev
                      (prod is same-origin behind the nginx /api proxy)
  CHAT_PROVIDER       "anthropic" (default) or "openai" — who writes the answer
                      (chat/generation/providers.py)
  ANTHROPIC_API_KEY / OPENAI_API_KEY
                      the chosen provider's key enables real chat generation;
                      without it the chat API still works but answers
                      extractively from retrieval only
  CHAT_MODEL          model id at that provider; defaults to claude-haiku-4-5
                      for anthropic, none for openai (set one)
  CHAT_EFFORT         thinking/reasoning effort ("none" openai only, "low", …),
                      sent as output_config.effort (anthropic) or
                      reasoning.effort (openai); unset = the model's default.
                      Thinking counts against the answer's token cap — keep
                      it low for chat. Haiku 4.5 rejects any effort
  REWRITE_PROVIDER / REWRITE_MODEL / REWRITE_EFFORT
                      the query rewriter (one short English search line per
                      Korean or follow-up question); each defaults to the
                      CHAT_* value — the model only when the provider matches
  RERANK_MODEL        cross-encoder over the retrieval candidates ("" disables;
                      English-only — the query rewrite anglicises Korean first)
  EMBED_MODEL         embedding model for retrieval (fastembed catalog name or a
                      key of chat/embedding.CUSTOM). The Dockerfile bakes the same
                      default; changing it re-embeds the corpus on next start
  DATABASE_URL        SQLAlchemy async URL. SQLite file by default (dev without
                      Docker); production is Postgres + pgvector:
                      postgresql+asyncpg://user:pass@db:5432/jhonglee
                      Schema is managed by Alembic (`alembic upgrade head`,
                      run by the container entrypoint)
  REDIS_URL           when set, the KV cache uses Redis; otherwise in-memory
  CHAT_HISTORY_TTL_DAYS  how long server-side chat sessions live in the cache
  CHAT_RATE_PER_MINUTE / CHAT_RATE_PER_DAY
                      per-visitor and per-IP ceilings on POST /api/chat/stream
                      (each Claude call costs money; 0 disables a window)
  CHAT_RATE_GLOBAL_PER_DAY
                      site-wide ceiling per day — the hard cap on the bill:
                      answers/day × cost per answer (≈ $0.003 on Haiku 4.5)
  OWNER_TOKEN         long random secret; presenting it (POST /api/auth/owner)
                      makes that browser the site owner, who can list and read
                      every conversation. Unset → owner login disabled
"""
import os
from functools import lru_cache


def _int(name: str, default: int) -> int:
    return int(os.getenv(name) or default)


class Settings:
    def __init__(self) -> None:
        raw = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://localhost:4173")
        self.cors_origins = [o.strip() for o in raw.split(",") if o.strip()]

        self.chat_provider = (os.getenv("CHAT_PROVIDER") or "anthropic").strip().lower()
        self.anthropic_api_key = os.getenv("ANTHROPIC_API_KEY", "")
        self.openai_api_key = os.getenv("OPENAI_API_KEY", "")
        default_model = "claude-haiku-4-5" if self.chat_provider == "anthropic" else ""
        self.chat_model = os.getenv("CHAT_MODEL") or default_model
        self.chat_effort = os.getenv("CHAT_EFFORT", "").strip()
        self.rewrite_provider = (os.getenv("REWRITE_PROVIDER") or self.chat_provider).strip().lower()
        same = self.rewrite_provider == self.chat_provider
        self.rewrite_model = os.getenv("REWRITE_MODEL") or (self.chat_model if same else "")
        self.rewrite_effort = os.getenv("REWRITE_EFFORT", "").strip() or (self.chat_effort if same else "")
        self.embed_model = os.getenv("EMBED_MODEL") or "Xenova/paraphrase-multilingual-MiniLM-L12-v2-q8"
        # "" disables the reranker, so here an empty value is kept, not defaulted
        self.rerank_model = os.getenv("RERANK_MODEL", "Xenova/ms-marco-MiniLM-L-6-v2")

        self.database_url = os.getenv("DATABASE_URL", "sqlite+aiosqlite:///./data/app.db")
        self.redis_url = os.getenv("REDIS_URL", "")
        self.chat_history_ttl_days = _int("CHAT_HISTORY_TTL_DAYS", 7)
        self.chat_rate_per_minute = _int("CHAT_RATE_PER_MINUTE", 15)
        self.chat_rate_per_day = _int("CHAT_RATE_PER_DAY", 100)
        self.chat_rate_global_per_day = _int("CHAT_RATE_GLOBAL_PER_DAY", 500)
        self.owner_token = os.getenv("OWNER_TOKEN", "")


@lru_cache
def get_settings() -> Settings:
    return Settings()
