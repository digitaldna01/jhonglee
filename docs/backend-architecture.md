# 백엔드 아키텍처 — 뼈대와 원칙

> be_src(FastAPI)의 구조 결정 기록. 기능을 추가하거나 저장소를 붙일 때 이 문서의 규칙을 따른다.
> 마지막 업데이트: 2026-10-28

## 결정 (2026-08)

| 항목        | 결정                                               | 이유                                                                                               |
| ----------- | -------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| 구조        | **기능별 패키지** (package-by-feature)             | 기능 하나 고칠 때 폴더 하나만 열도록. 레이어별(routers/schemas/ml) 구조는 기능 5개부터 흩어짐      |
| DB          | **Postgres + pgvector** (SQLAlchemy 2.0 async, asyncpg), 스키마는 Alembic | 2026-08-29 SQLite에서 전환. 영속 데이터와 벡터를 한 DB에 — 하이브리드 검색을 SQL로, 백업 하나(pg_dump), 컨테이너 하나만 추가. `DATABASE_URL` 미설정 시 SQLite로 폴백(Docker 없는 로컬 개발) |
| 캐시/세션   | **`core/cache.py` 인터페이스**, 구현 memory \| **Redis** | 2026-08-29 RedisCache 구현·compose 추가. `REDIS_URL` 하나로 선택. 챗 세션·레이트리밋·시맨틱 캐시의 자리 |
| 벡터 저장   | **pgvector** (별도 벡터 DB 없음)                    | 사이트 규모에서 Qdrant급 스케일은 불필요, 운영 표면 최소화. retrieval.py의 저장소 부분만 교체하면 나중에 전용 벡터 DB로 이전 가능 |
| RAG 프레임워크 | **직접 구현** (LangChain/LangGraph 미사용) — 2026-08-29 결정 | 파이프라인 전체가 500줄 안쪽이고 모든 단계가 보임(토크나이저·SQL·정규화까지 열어봐야 했던 문제들이 실제로 있었음). LangChain은 API 변동이 잦아 "오래 쓸 사이트"와 안 맞고, 학습 목표(RAG를 깊이)와도 충돌. `service.answer()`가 전송 무관 이벤트 제너레이터라, 흐름이 그래프(조건 분기·재검색 루프·도구 선택)가 되는 P3 이후엔 LangGraph를 **배선 계층**으로만 `chat/graph.py`에 도입 가능 — 조각(embedding/store/generation)은 그대로. LangChain의 Document/VectorStore/Retriever 추상화는 그때도 안 씀(하이브리드 검색은 raw SQL) |
| 정체성      | **익명 visitor 쿠키** (`core/deps.py`), OAuth 없음 | 좋아요 중복 방지·댓글 귀속에 충분. 세부(닉네임 등)는 social 구현 때 결정                           |
| 챗 히스토리 | **서버 저장** — Redis, TTL 7일 (2026-08-29 구현)     | 클라이언트는 페이지당 `session_id`만 보냄. 옛 클라이언트의 history도 받되 서버 사본이 우선          |
| 레이트 리밋 | 방문자 쿠키 **+ IP** 이중, 분/일 고정 윈도우 **+ 사이트 전역 일일 상한**(`CHAT_RATE_GLOBAL_PER_DAY`=500) (`core/ratelimit.py`) | Claude 호출은 돈. 전역 상한이 청구서의 하드캡(500 × ≈$0.003 = 하루 $1.5, 월 $45 이상 불가). 마지막에 세어 한 남용자가 남의 예산을 먹기 전에 자기 한도에 걸리게. 429에 `X-RateLimit-Scope`(visitor/ip/global)를 실어 프런트가 문구를 고름. IP는 `CF-Connecting-IP` → XFF → peer 순 |
| 생성 모델   | **Claude Haiku 4.5** (`CHAT_MODEL`) — 2026-08-29 조사 후 유지. **2026-10-28 제공사·역할별 모델 선택 추가**: 답변 `CHAT_PROVIDER/MODEL/EFFORT`, 질문 재작성 `REWRITE_*`(기본은 답변 설정) — `chat/generation/providers.py`, 기본값은 그대로 | 채팅 SSE는 첫 토큰 지연이 전부: Haiku 4.5는 추론 없음이 기본이라 설정 없이 TTFT <1s, 2026 경쟁 소형 모델(GPT-5.6 Luna, Gemini 3.5 Flash-Lite)은 기본이 reasoning이라 추론을 꺼야 하고 그 상태 품질 자료가 없음. 답변당 ≈$0.003 → 월 $5 수준이라 가격은 결정 요인 아님. Gemini 무료 티어는 방문자 질문이 학습 데이터로 쓰여 프로덕션 제외. 두 번째 제공사가 필요해지면 `generation/` 패키지로 승격(규칙 6). 키 발급 후 Sonnet 5 판정자로 답변 품질 골든셋 측정 예정. 2026-10-28: 답변 톤 비교를 위해 OpenAI를 두 번째 제공사로 — 예고대로 `generation/` 패키지로 승격(규칙 6). 답변(스트리밍)과 질문 재작성(1콜)은 역할마다 `Target(provider, model, effort)`를 받아 같은 `providers.stream/complete`를 쓰고 그 위는 제공사를 모른다 — 재작성은 검색 한 줄이라 작은 모델로 충분해 따로 둠. OpenAI는 Responses API, `store: false`(방문자 질문을 OpenAI 쪽에 남기지 않음). 생각/추론 토큰이 답변 상한(`CHAT_MAX_TOKENS`, 2026-10-28 800 → 4000)을 같이 쓰므로 effort는 낮게(`low`, OpenAI는 `none`도). 어느 쪽으로 갈지는 judge_answers 비교 후 |
| 검색 융합   | **점수 합** `cos(q) + 0.3·cos(q+앵커 제목) + 0.1·kw`, RRF 아님 — 2026-08-29 | 9문서 코퍼스에선 dense 후보가 곧 전체라 RRF가 평평해져 키워드 리스트 *소속*이 순위를 지배. 코사인 크기를 살리는 점수 합이 골든셋 전 항목에서 우위 (rag-design-notes/retrieval.md §2.6). `rrf()`는 대안 융합으로 유지 |
| 대화 로그   | **Postgres `chat_logs`** append-only                 | 질문·검색 결과(id+score)·답·모델·시간. 골든셋 확장과 사후 검색 품질 판단의 재료. 쓰기 실패해도 답변은 안 깨짐 |

## 레이아웃

```
be_src/app/
  main.py               create_app(): 기능 라우터 마운트 + lifespan
  core/                 도메인 없는 인프라
    config.py           환경변수 → Settings (모든 knob의 목록이 docstring에)
    lifespan.py         시작: 임베딩 warmup / 종료: cache close, DB dispose
    db.py               async 엔진(지연 생성) + get_session Depends + Base
    cache.py            KVCache 프로토콜 (get/set/delete/incr/close + ttl) — MemoryCache | RedisCache
    deps.py             get_visitor_id (익명 쿠키 jhl_vid), get_client_ip (Cloudflare/nginx 뒤 실제 IP)
    ratelimit.py        RateLimiter(cache).hit(key, limit, window) — 고정 윈도우, INCR+TTL
    auth.py             Principal 계층: Visitor(익명 쿠키) ← Owner(Visitor + OWNER_TOKEN 쿠키). get_principal Depends
  auth/                 주인의 문: POST /api/auth/owner (토큰 검사, IP당 5/분) → jhl_owner 쿠키. 방문자는 아무것도 필요 없음
  content/              축 ②: "내가 만든 것" — 읽기 전용, corpus.json이 소스 (chat이 빌려 씀)
    repository.py       corpus.json 로더 (DOCS / NODES / BIO / by_id)
    service.py          list_posts · get · exists · nodes  ← 타 기능은 여기만 호출
    router.py           GET /api/content/posts, /posts/{slug}
  chat/                 축 ①: 랜딩 RAG  (content에 의존, 역방향 없음)
    router.py           HTTP만: /graph, /stream(SSE 직렬화)
    service.py          retrieve → context → generate 오케스트레이션, (event, payload) 이벤트 생성
    retrieval/          패키지(규칙 6 첫 적용): __init__ warmup(인덱스 sync + 엣지)·edges·retrieve(context_title=) /
                        hybrid.py dense + 키워드 + 앵커를 점수 융합(rank) / edges.py 그래프 엣지(상호 2-NN ∩ 평균+0.5σ, 부유 허용)
    embedding.py        fastembed 로드 + 카탈로그 밖 모델 등록(CUSTOM). app import 없음 → Dockerfile이 직접 실행해 사전 다운로드
    store.py            VectorStore 인터페이스: search(코사인)·keyword_search(tsvector | BM25) — PgVectorStore | MemoryStore(SQLite 폴백); 공용 토크나이저
    ingest.py           corpus.json → 청크 계획(해시) → 바뀐 것만 임베딩·삽입, 사라진 것 삭제. `python -m app.chat.ingest`
    models.py           rag_documents · rag_chunks (vector(384) HNSW + tsv 생성 컬럼 GIN) — corpus.json의 파생 인덱스; chat_sessions · chat_logs
    rewrite.py          검색용 질문 재작성: 한국어·참조어 있는 후속 → 독립 영어 질문(설정된 모델 1콜 — providers.complete, 검색에만 사용, 실패 시 원문)
    generation/         패키지(2026-10-28 승격): __init__ generate() — (event, payload) async 제너레이터 + 추출식 폴백 /
                        providers.py 모델 호출 한 곳: Anthropic(Messages) | OpenAI(Responses), 역할별 Target(answerer · rewriter) — stream·complete
    prompts.py          시스템 프롬프트(페르소나·해요체·근거 규칙·미기재 처리, docs/rag-design-notes/generation.md §2.11)·컨텍스트 조립 —
                        톤 수정은 여기서, 판정은 scripts/judge_answers.py로
    history.py          모델의 작업 기억: 캐시 키 chat:session:{vid}:{sid}, 마지막 8교환 + last_sources — 캐시 미스면 chat_logs에서 재구성
    chatlog.py          conversation.service.record를 감싼 best-effort 래퍼 (chat_logs의 쓰기는 한 곳)
    conversation/       "대화 = 주소" (/api/chat/sessions/*, 2026-08-30)
      domain.py         Conversation · Turn · Source — frozen dataclass, ORM 행이 아니라 조립된 값
      repository.py     ConversationRepository(Protocol): SqlConversationRepository(chat_sessions + chat_logs) | MemoryConversationRepository(테스트)
      policy.py         접근 표(순수 함수): 읽기 = id를 아는 누구나 · 이어 말하기 = 시작한 방문자만 · 전체 목록 = Owner
      service.py        ConversationService: begin(답하기 전 주소 선점/검증) · view · mine · all · record · working_memory — NotFound/Forbidden
      schemas.py · router.py
    schemas.py
  demos/kmeans/         축 ②: 인터랙티브 데모 API (router · service · schemas)
  demos/lsa/            축 ②: LSA 검색 데모 — scripts/build_lsa_demo.py가 오프라인 fit(TF-IDF+SVD, scikit-learn)한
                        아티팩트(~24 MB: npz 행렬 + 스니펫 SQLite)를 numpy만으로 서빙; 상주 ~16 MB, 쿼리 ~1 ms
  social/               축 ③ (예정): 좋아요·댓글 — __init__ docstring에 계획 (Principal은 core/auth 공용)
tests/                  TestClient 스모크 (기능별 1개 이상)
be_src/migrations/      Alembic (env.py는 DATABASE_URL을 읽음; 0001 pgvector 확장, 0002 rag_* + HNSW, 0003 chat_logs)
be_src/docker-entrypoint.sh  `alembic upgrade head` 후 uvicorn — 컨테이너 시작마다 스키마 동기화
```

## 규칙

1. **라우터는 HTTP만.** 파싱·응답 형태·상태코드·SSE 직렬화. 로직은 `service.py`.
   서비스는 전송을 모른다 — `chat.service.answer()`는 `(event, payload)` 튜플을 내는
   **async 제너레이터**이고 라우터가 SSE 문자열로 바꾼다. 챗 경로는 DB 조회(asyncpg)와
   Anthropic 스트리밍이 모두 async라 끝까지 async; CPU 작업(임베딩)만 `asyncio.to_thread`.
2. **저장소는 인터페이스 뒤에.** 휘발 상태는 `core.cache.get_cache()`, 영속은 `core.db.get_session`.
   클라이언트 라이브러리(redis, sqlite)를 기능 코드가 직접 import하지 않는다.
   구현 선택은 환경변수(`REDIS_URL`, `DATABASE_URL`) 하나로.
3. **기능 간 의존은 service 함수로만.** social이 slug를 검증하면 `content.service.exists()`.
   다른 기능의 repository/내부 모듈 import 금지.
4. **상태는 종류별로 자리가 정해져 있다.**

   | 상태                              | 수명      | 자리                                 |
   | --------------------------------- | --------- | ------------------------------------ |
   | 파생 콘텐츠 (corpus.json)         | 배포 단위 | 파일 → 메모리 (`content.repository`) |
   | ML 런타임 (임베딩 모델)           | 프로세스  | 메모리, lifespan warmup              |
   | 세션/휘발 (모델 작업 기억, 레이트리밋 카운터) | TTL | `core.cache` (Redis) — `chat/history.py`, `core/ratelimit.py` |
   | 대화 (주소 + 전사, append-only)     | 영구      | `chat_sessions` + `chat_logs` (Postgres) — `chat/conversation/` |
   | 영속 사용자 데이터 (좋아요, 댓글) | 영구      | `core.db` (Postgres)                 |
   | 청크 벡터 (corpus.json의 인덱스)   | 콘텐츠 해시 | `rag_chunks.embedding` (pgvector) — 시작 시 증분 sync |

5. **새 기능 추가 절차.** `app/<feature>/{router,service,schemas}.py` 생성 → `main.py`에
   `include_router(..., prefix="/api")` 한 줄 → `tests/`에 스모크 1개.
   DB 모델은 `app/<feature>/models.py`에 두고 `migrations/env.py`에서 import →
   `alembic revision --autogenerate -m "..."`. 마이그레이션은 Postgres/SQLite 양쪽에서
   돌아야 한다 (Postgres 전용 SQL은 `dialect.name` 분기).

6. **모듈이 커지면 같은 이름의 패키지로.** 한 파일이 길어지거나 나눠야 할 때 새 이름을 만들지 말고
   `retrieval.py` → `retrieval/` 폴더로 승격해 하위 모듈로 쪼갠다. `__init__.py`가 기존 공개 함수를
   re-export하므로 호출부 import(`from .retrieval import retrieve`)는 그대로.

   ```
   chat/retrieval.py            →   chat/retrieval/__init__.py   (warmup, edges, retrieve — 2026-08-29 승격됨)
                                    chat/retrieval/hybrid.py     (dense + 키워드 + 앵커, 점수 융합)
                                    chat/retrieval/edges.py      (그래프 엣지)
   chat/models.py               →   chat/models/__init__.py, models/rag.py, models/log.py
   ```
   기준: 파일이 ~300줄을 넘거나, 서로 다른 이유로 바뀌는 코드가 한 파일에 섞이기 시작할 때.

## API 표면

```
GET  /api/health
GET  /api/content/posts              GET /api/content/posts/{slug}
GET  /api/chat/graph                 POST /api/chat/stream (SSE; body {question, session_id?, history?}; 429 + Retry-After; 403 남의 세션)
GET  /api/chat/sessions/{sid}        전사 (id를 알면 누구나; can_continue는 시작한 방문자만; sources[].url — 인용 링크, 페이지 없는 문서는 null)
GET  /api/chat/sessions?scope=mine|all   내 것 / 전체(Owner만, 403)
POST /api/auth/owner {token}         DELETE /api/auth/owner   GET /api/auth/me
GET  /api/kmeans/dataset             POST /api/kmeans/run
POST /api/lsa/search                 (아티팩트 없으면 503 + 생성 명령 안내)
--- planned ---
POST /api/social/posts/{slug}/likes  GET/POST /api/social/posts/{slug}/comments
```

## 배포 메모

- `docker-compose.yml` (Pi): `backend` + `db`(`pgvector/pgvector:pg17`, arm64) + `redis`(`redis:7-alpine`).
  backend는 두 서비스의 healthcheck를 기다린 뒤 시작. 볼륨: `db-data`, `redis-data`
- **프로덕션 설정은 deploy.yml이 매 배포마다 `.env`로 새로 씀** — 비밀은 GitHub Actions Secrets(`ANTHROPIC_API_KEY`,
  `OPENAI_API_KEY`, `POSTGRES_PASSWORD`, `OWNER_TOKEN`), 나머지는 저장소 변수 `BACKEND_ENV`(한 줄에 `KEY=value` 하나).
  Pi에 직접 둔 `.env`는 `actions/checkout`의 `git clean -ffdx`에 지워지므로 소용없음
  (2026-08-29 확인: 프로덕션 backend에 ANTHROPIC_API_KEY가 비어 있었음). `POSTGRES_PASSWORD`는 첫 배포 후 **변경 금지**
  (DB 볼륨이 초기 비밀번호를 보존). 로컬 템플릿은 루트 `.env.example`
- **backend는 `.env` 전체를 받는다(`env_file`, 2026-11-29)**. 그 전에는 compose 세 파일이 변수 8–11개를 손으로 전달해서
  `CHAT_RATE_*`·`RERANK_MODEL`·`CHAT_HISTORY_TTL_DAYS`·`EMBED_MODEL`은 `.env`에 써도 무시됐고, deploy.yml은 비밀 3개만 써서
  `CHAT_MODEL`이 프로덕션에 닿을 길이 없었다. 이제 compose가 정하는 건 `CORS_ORIGINS`·`DATABASE_URL`·`REDIS_URL`뿐(`.env`보다 우선).
  프로덕션 파일은 짧은 형식 `env_file: .env`(모든 Compose v2에서 동작, 배포가 늘 파일을 씀), dev는 `required: false`(파일 없이도 뜸).
  빈 값은 기본값으로 읽는다(`config._int` — 전달 목록이 사라지며 `CHAT_RATE_PER_MINUTE=` 같은 빈 줄이 들어올 수 있어서)
- **Pi는 2GB** (Pi 4 B Rev 1.5, `free -h` 1.8Gi; 2026-08-29 확인). 2026-08-29에 다음을 적용함:
  - 메모리 cgroup 활성화 (`/boot/firmware/cmdline.txt`에 `cgroup_enable=cpuset cgroup_enable=memory cgroup_memory=1`) —
    이게 없으면 `docker stats`가 0B이고 compose `mem_limit`도 무시됨
  - 스왑 200MB → **1GB** (`/etc/dphys-swapfile` `CONF_SWAPSIZE=1024`)
  - 데스크톱 종료: `systemctl set-default multi-user.target` (GUI가 ~260MB를 먹고 있었음)
  - 결과: OS + dockerd + Actions 러너 기본 사용량 **~250MB**. 새 스택 예산 ≈ backend ~1.1GB(다국어 int8 모델) + Postgres/Redis/nginx 0.15GB → ~1.5GB/1.8GB
    (여유 ~300MB — 리랭커 자리 없음. 스왑 사용이 보이면 `EMBED_MODEL=BAAI/bge-small-en-v1.5`로 회귀, −350MB)
  - **VS Code Remote-SSH를 Pi에 붙이면 +~420MB** (node 서버 4개). 배포 중엔 끊을 것; 평소엔 터미널 ssh 권장
  - compose `mem_limit`: backend 1300m · postgres 256m · redis 96m · web 64m
  - 네트워크: Wi-Fi 5GHz(`KT_GiGA_5G_F48D`, ch149), IP 172.30.1.5 (공유기가 공인 IP:22022 → 이 주소로 포트포워딩하므로 사실상 고정,
    MAC d8:3a:dd:27:c7:04). 맥 `~/.ssh/config`: `ssh raspberrypi`(LAN) / `ssh rpi-external`(외부, 키 인증)
  - **Wi-Fi 프로필 우선순위**: 2026-08-29 재부팅 장애의 원인은 `KT_GiGA_5G_MAX`(다른 AP, 다른 서브넷) 프로필이
    autoconnect-priority 100으로 메인 공유기(`KT_GiGA_5G_F48D`)보다 높았던 것. F48D를 200으로, MAX를 0으로 둘 것
    (`nmcli connection modify "<name>" connection.autoconnect-priority N`)
  - **SSH**: 공인 IP:22022가 인터넷에 포워딩돼 7일간 실패 로그인 13.8만 건 관측 → 2026-08-29 **키 전용으로 전환**
    (`/etc/ssh/sshd_config.d/50-keys-only.conf`: PasswordAuthentication no, PermitRootLogin no, MaxAuthTries 3).
    새 기기는 `ssh-copy-id`로 키 등록 필요. 같은 날 fail2ban(backend=systemd — Bookworm엔 auth.log 없음) 설치,
    **Tailscale** 도입 후 공유기의 SSH 포워딩(22022·2222) 삭제 → 인터넷에 열린 건 80/443(웹, Cloudflare 경유)뿐.
    외부 접속은 `ssh rpi-external`(Tailscale 주소, 집 안팎 동일)
  - **헤드리스 복구 절차** (재부팅 후 Wi-Fi가 안 붙어 SSH 불가였던 사례): Bookworm은 `wpa_supplicant.conf`를 bootfs에 넣는
    옛 방식이 안 통함. 대신 bootfs에 `firstrun.sh`(nmcli/imager_custom으로 Wi-Fi 등록 후 스스로 삭제)를 두고
    `cmdline.txt` 끝에 `systemd.run=/boot/firmware/firstrun.sh systemd.run_success_action=reboot systemd.unit=kernel-command-line.target`
    을 붙이면 첫 부팅에서 한 번 실행됨. macOS는 bootfs(FAT)만 마운트 가능, rootfs(ext4)는 못 읽음
  - Postgres `shared_buffers=32MB`·`max_connections=10`, Redis `maxmemory 48mb`
  - backend가 최대 소비자(onnxruntime + 임베딩 모델). fp32 다국어 모델(+560MB)은 불가라 **int8 양자화판(+354MB)** 채택
    (rag-design-notes/retrieval.md §임베딩 모델)
- 스키마: 컨테이너 entrypoint가 `alembic upgrade head` 실행 → 배포 = 마이그레이션 자동 적용
- RAG 인덱스: 시작 시 `retrieval.warmup()`이 corpus.json과 `rag_chunks`를 해시로 대조해 바뀐 청크만 임베딩
  (첫 부팅 30청크 2.6s, 이후 0.0s). 임베딩 모델을 바꾸면 해시가 전부 달라져 자동 재임베딩 — 단 차원이
  바뀌면(384→1024) `vector(N)` 컬럼·HNSW 인덱스 마이그레이션이 먼저 필요
- 키워드 인덱스: `rag_chunks.tsv`는 생성 컬럼이라 Postgres가 삽입 시 스스로 채움 — 인제스트 코드는 모름 (0004)
- 비용 관리 3겹: ① 콘솔 — 자동 충전 끔(선불 크레딧이 곧 하드캡), 월 지출 한도·알림 ② 앱 — 방문자/IP 리밋 + 전역 일일 상한 ③ 관찰 —
  `chat_logs.input_tokens/output_tokens`(0005, Anthropic 스트림의 usage)로 `scripts/usage_report.py`가 일별 토큰·USD·30일 예상치를 출력.
  키 오류(401)·크레딧 소진(400)·모델 퇴역(404)은 전부 추출식 폴백으로 서비스가 유지되며 이유는 backend 로그 WARNING에 남는다
- `chat_logs`는 디스크(Docker 볼륨, microSD)에만 쌓이고 요청 경로에서 읽지 않는다 — 행당 ~1 KB, 하루 50질문이면 연 20 MB.
  Postgres RAM은 `shared_buffers=32MB`·`mem_limit 256m`로 고정. 골든셋 채굴은 `docker compose exec -T backend python scripts/mine_golden.py --out -`
- 로컬: `docker compose -f docker-compose.yml -f docker-compose.local.yml up --build`(프로덕션 파일 위의 오버레이 — 같은 메모리 제한·
  Postgres 튜닝·Redis 설정, 이미지만 로컬 빌드. Apple silicon이라 arm64. 2026-11-29부터. 그 전의 독립 파일은 mem_limit·OWNER_TOKEN이 없어
  "동형"이 아니었음. Postgres 5433·Redis 6380 노출) / `docker-compose.dev.yml`(핫 리로드).
  Docker 없이 `pytest`·uvicorn만 돌리면 SQLite + MemoryCache로 폴백
- 2026-08-29 이전의 `backend-data` 볼륨(SQLite)은 더 이상 마운트하지 않음 — 데이터 없었음(social 미구현)
