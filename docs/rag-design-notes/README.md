# RAG 설계 노트 — 검색·인덱싱 기법과 채택 결정

> 랜딩 "Ask me anything" RAG의 기술 조사 + 이 사이트 기준 채택/보류 결정 기록.
> 살아있는 문서 — 새 기법을 찾으면 해당 주제 파일에 추가하고, 결정이 바뀌면 표를 갱신한다.
> 2026-10-28 주제별 파일로 분할 — 절 번호(§)는 그대로라 기존 참조("§2.10")는 아래 표로 찾는다.
>
> 전제 규모: 문서 10~20개(mdx 포스트 + bio), 청크 수백 개 이하, 라즈베리파이 배포.
> 마지막 업데이트: 2026-10-28

## 목차

| 절 | 파일 |
|---|---|
| §0 현재 아키텍처 | 이 파일 |
| §1 문서 스키마, 코퍼스 전용 문서 | [corpus-schema.md](corpus-schema.md) |
| §2 기법별 판정, 임베딩 모델, 배포 전 메모리 실측 | [retrieval.md](retrieval.md) |
| §2.5 후속 질문 처리 | [conversation.md](conversation.md) |
| §2.6 하이브리드 검색, 골든셋 | [retrieval.md](retrieval.md) |
| §2.7 생성 프롬프트 프로빙 | [generation.md](generation.md) |
| §2.8 랜딩 그래프 엣지 | [graph-edges.md](graph-edges.md) |
| §2.9 답변 품질 판정 | [generation.md](generation.md) |
| §2.10 검색용 질문 재작성 | [conversation.md](conversation.md) |
| §2.11 답변 프롬프트 v2 → v3 | [generation.md](generation.md) |
| §2.12 리랭커 + 1위 문서 전문 | [retrieval.md](retrieval.md) |
| §2.13 전체 코퍼스 컨텍스트·톤·LangGraph·Neo4j 조사 (2026-10-28) | [full-context.md](full-context.md) |
| §4 로드맵 | 이 파일 |
| §2 조사 출처 | [retrieval.md](retrieval.md) 끝 |

---

## 0. 현재 아키텍처 (요약)

```
시작 → corpus.json 청크 해시 vs rag_chunks 대조 → 바뀐 청크만 임베딩 (chat/ingest.py)
질문 → 임베딩(fastembed, multilingual-MiniLM-L12 int8 — chat/embedding.py)
     → pgvector `ORDER BY embedding <=> q` (문서별 최고 청크 DISTINCT ON → top-4)
       (DATABASE_URL이 SQLite면 numpy MemoryStore로 동일 동작)
     → 컨텍스트 조립(desc + bio 상시 포함)
     → Claude Haiku 4.5 스트리밍 (키 없으면 추출식 폴백)
     → SSE: sources → delta → done
```

- 코드: `chat/ingest.py`(증분 sync), `chat/store.py`(pgvector | numpy), `chat/retrieval.py`(검색·엣지),
  `chat/router.py`(SSE), `chat/prompts.py`(프롬프트)
- 그래프 엣지도 같은 임베딩에서 파생 — 서로의 최근접 2개 안에 있고(상호 kNN) 평균 + 0.5σ 이상인 쌍만, 나머지는 부유 (§2.8)

## 4. 로드맵

- [x] **P1** frontmatter 전환 + corpus.json 빌드 파이프라인 (fe/be 단일 소스) — 2026-08-23
      `npm run corpus` → be_src/app/data/corpus.json + fe corpus.gen.json (커밋 대상)
- [x] **P1** 섹션 청킹 + 템플릿 컨텍스추얼 임베딩 — 2026-08-23
      청크 = `##` 섹션(≤2200자), passage = "From {title} ({kind}; {tags}): {chunk}",
      문서 점수 = max(청크), summary 합성 청크로 본문 빈약한 문서도 검색 가능
- [x] **P2-0** 인프라: Postgres+pgvector, Redis, Alembic, compose 3종 — 2026-08-29
- [x] **P2-1** rag_documents/rag_chunks(vector(384), HNSW) + `chat/ingest.py` 해시 sync + retrieval→pgvector, 챗 경로 async — 2026-08-29
      청크 id = `{doc}#{sha256(model+passage)[:12]}` (DB 쪽에서 생성 — build-corpus.mjs 수정 불필요)
- [x] **P2-2** 서버 세션(Redis, history.py) + 레이트 리밋(방문자+IP) + `chat_logs` — 2026-08-29.
      프런트는 페이지당 `session_id` 전송, 429는 안내 문구로 처리. 시맨틱 캐시는 로그로 반복 질문 비율을 본 뒤 결정
- [x] **P2-3** 후속 질문 앵커: 이전 턴 1위 문서 제목 + 세션 `last_sources` (§2.5) — 2026-08-29
- [x] **P2-4** 하이브리드 검색: `rag_chunks.tsv`(GIN) | 메모리 BM25, 점수 융합 + 게이트, `retrieval/` 패키지 승격,
      `eval_retrieval.py --sweep/--pg` (§2.6) — 2026-08-29
- [x] **P2-5** 골든셋 채굴 `scripts/mine_golden.py`: chat_logs → 후보 → 라벨 → merge (§2.6) — 2026-08-29.
      배포 후 실제 질문이 쌓이면 돌려서 재스윕 — 이게 평가 주도 루프의 시작점
- [x] **P3 → 완료 2026-08-31** corpus.json/corpus.gen.json을 커밋 대상에서 제외 — deploy.yml이 web 번들을 만들기 전에
      `npm run corpus`를 돌려 두 이미지가 같은 실행에서 나온 코퍼스를 담는다. 로컬은 클론/포스트 수정 후 `npm run corpus`
      (없으면 backend가 생성 방법을 알려주며 거부). 다음 단계였던 "`/api/content/*`가 rag_documents를 읽기"는 그대로 후보
- [x] **P2-6** 그래프 엣지 z-score 임계값 + 부유 노드 (§2.8) — 2026-08-29
- [ ] **P2** `relations` 선언 엣지 + 그래프 표시 구분
- [x] **P3 → 완료 2026-08-29** 한국어 질문 대응 — 골든셋 실측 후 **multilingual-MiniLM-L12 int8**로 교체
      (KO recall@4 64%→93%, EN 100% 유지, +354MB). `chat/embedding.py` 커스텀 등록, `scripts/eval_retrieval.py` 편입.
      배포 전 arm64 실측(§2 임베딩 배치): 백엔드 575 MB — 스왑 없이 들어감, bge-small 회귀 불필요
- [ ] **P3** 리랭커 (fastembed rerank) — 검색 품질 문제가 실측되면
- [x] **P2-3** 후속 질문 1단계: 골든셋 `followup` + 제목 앵커 가중 RRF — 2026-08-29 (§2.5)
- [x] **답변 프롬프트 v3 — 2026-08-30** 주인의 보이스 가이드를 프롬프트로, 판정 18/6/3, 해요체 슬립 0, 근거 없는 주장 유지 (§2.11).
      다음: 배포 후 실제 로그의 질문으로 `eval_questions.json` 보강, 루브릭은 판정 근거를 읽으며 다듬기
- [x] **P3 → 완료 2026-08-30** 질문 재작성 (`chat/rewrite.py`): 한국어 또는 참조어가 있는 영어 후속 → 독립 영어 질문으로 검색. 골든셋 KO 12→14/14, FU-A 10→11/11, FU-D 1→2/2 (§2.10)
