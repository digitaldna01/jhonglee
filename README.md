# jhonglee.com

개인 포트폴리오 사이트 — 프로젝트/글을 **지식 그래프 랜딩**과 **RAG 챗**으로 탐색한다.
Raspberry Pi(arm64) 위 Docker Compose로 self-host.

```
fe_src/     React + Vite (+ nginx, /api 프록시)  — 포스트(mdx)가 사이트 콘텐츠이자 RAG 코퍼스의 단일 소스
be_src/     FastAPI — 콘텐츠 API · RAG 챗(SSE) · 데모 API      → be_src/README.md
docs/       설계 결정 기록 — backend-architecture.md, rag-design-notes/, design-system.md(디자인)
```

## 아키텍처 한눈에

```
mdx 포스트 ──(npm run corpus)──▶ corpus.json ──▶ 백엔드 시작 시 해시 대조 → 바뀐 청크만 임베딩 → Postgres(pgvector + tsvector)
브라우저 ──POST /api/chat/stream──▶ FastAPI ──▶ 하이브리드 검색(코사인 + 키워드, 점수 융합) → Claude 스트리밍 ──SSE──▶ 브라우저
                                     └─ Redis: 세션·카운터 (core/cache.py)
```

- 지식의 원본은 `fe_src/src/posts/*.mdx` + `fe_src/src/content/*.md` 하나뿐. 사이트 페이지·그래프 노드·챗 검색이 모두 여기서 파생
  (+ 빌더가 생성하는 프로젝트 목록 문서 하나 — "뭐 만들었어?"에 전체 목록으로 답하기 위해)
- 임베딩: fastembed(ONNX) 다국어 MiniLM-L12 **int8**, 384차원 — 한국어 질문 → 영어 문서 cross-lingual 검색. 세부는 `docs/rag-design-notes/retrieval.md`
- 대화는 주소를 갖는다: 첫 답변 뒤 URL이 `/chat/<id>`가 되고, 그 링크로 누구나 읽을 수 있다(이어 말하기는 시작한 브라우저만). 주인은 `/admin`에서 `OWNER_TOKEN`으로 로그인해 전체 대화를 본다

## 실행

| 목적 | 명령 | 주소 |
|---|---|---|
| 개발 (핫 리로드) | `docker compose -f docker-compose.dev.yml up --build` | http://localhost:5173 |
| 프로덕션 동형 (nginx, Pi의 메모리 제한 그대로) | `docker compose -f docker-compose.yml -f docker-compose.local.yml up --build` — 프로덕션 파일 위에 로컬 빌드를 얹는 오버레이. `.env`에 `POSTGRES_PASSWORD` 필요 | http://localhost:8080 |
| Pi (CI가 실행) | `docker compose up -d` — `main` 푸시 → GHCR 빌드 → self-hosted runner | https://jhonglee.com |
| 디자인 시스템 (Storybook, 호스트에서) | `cd fe_src && npm run storybook` — 토큰·규칙은 `src/design/*.mdx`, 컴포넌트는 옆의 `*.stories.jsx` | http://localhost:6006 |

- 설정은 compose 파일 옆 `.env` 하나 (`.env.example` 참고) — backend가 파일 전체를 받으므로(`env_file`) `config.py`의 모든 변수가 통한다.
  **프로덕션은 배포 워크플로가 Pi에서 `.env`를 생성**: 비밀은 GitHub Actions Secrets(`ANTHROPIC_API_KEY`, `OPENAI_API_KEY`,
  `POSTGRES_PASSWORD`, `OWNER_TOKEN`), 나머지(`CHAT_MODEL`, 레이트 리밋 등)는 저장소 변수 `BACKEND_ENV`에 한 줄에 하나씩.
  키가 없으면 챗은 검색 결과만으로 답함
- 일상 작업은 `develop`에서(로컬 체크아웃·dev 도커가 서빙하는 브랜치). `main`은 PR(develop → main)로만 바뀌고,
  머지 = 배포(관리자 포함 직접 push 불가, 승인 0명이라 혼자 머지 가능)
- 로컬 스택에서 Postgres는 `localhost:5433`, Redis는 `localhost:6380`으로 노출 (DB 뷰어 연결용)
- `corpus.json`/`corpus.gen.json`은 생성물(gitignore) — 배포마다 CI가 `npm run corpus`로 다시 만든다.
  로컬에선 클론 직후와 포스트를 고친 뒤 `cd fe_src && npm run corpus` (dev 백엔드는 다음 시작 때 바뀐 청크만 재임베딩)

## 더 읽기

- `docs/backend-architecture.md` — 패키지 구조, 규칙, 상태의 자리, 배포 메모
- `docs/rag-design-notes/` — 검색·인덱싱 기법 조사와 채택 결정, 로드맵 (README가 목차, 주제별 파일)
- `CLAUDE.md` · `.claude/` — Claude Code 작업 규칙, 훅(git 가드, 포스트 검사, lint), 스킬(`/post`, `/release`), 에이전트(`ko-reviewer`)
