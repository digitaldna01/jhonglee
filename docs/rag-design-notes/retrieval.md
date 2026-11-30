# 검색 — 기법 조사·임베딩·하이브리드·리랭커

> [RAG 설계 노트 목차](README.md)로 돌아가기 · 절 번호(§)는 분할 전 그대로.

## 2. 검색·인덱싱 기법 조사 (2026)

2026년 표준 파이프라인:

```
질문 → (질문 재작성) → 하이브리드 검색(dense top-50 + BM25 top-50, RRF 융합)
     → 크로스인코더 리랭킹 → top 5–8 → 컨텍스트 빌더 → LLM(인용 구조화)
```

### 기법별 판정

| 기법 | 내용 | 보고된 효과 | 이 사이트 판정 |
|---|---|---|---|
| **Contextual Retrieval** | 청크 앞에 문서 문맥 요약을 붙여서 임베딩 (Anthropic) | top-20 검색 실패 35%↓, BM25 결합 시 49%↓, 리랭킹까지 67%↓ | ✅ **채택** — LLM 없이 frontmatter 템플릿으로: `"From {title} ({kind}, {tags}): {chunk}"` |
| **하이브리드 검색** | dense 임베딩 + BM25 키워드, RRF로 융합 | 고유명사·정확 키워드 질문 보완, 단일 방식 대비 일관된 우위 | ✅ **구현 (2026-08-29, §2.6)** — Postgres `tsvector`(GIN) + 메모리 BM25. 융합은 RRF가 아니라 점수 합 — 이 규모에선 RRF가 평평해짐 |
| **부모-자식(계층) 청킹** | 작은 자식 청크(128–256tok)로 검색, 큰 부모(512–1024tok)를 LLM에 제공 | 2025–26 프로덕션에서 가장 널리 채택된 패턴 | ✅ **채택** — 섹션 청크로 검색; 컨텍스트는 1위 문서 **본문 전체**(최대 포스트 ~11KB ≈ 3k tok, 2026-09-07) + 2–4위 summary+해당 섹션. A/B: 발췌만으로는 "영상 어떻게 만들었어?"에 오답, 전문으로는 정답(§2.12) |
| **청크 크기** | 사실형 256–512tok, 분석형 512–1024tok | — | 섹션(`##`) 경계 우선, 256–512tok 목표 |
| **청크 오버랩** | 10–20% 권장이 통설 | 2026-01 체계 분석에선 이득 없음, 인덱싱 비용만 증가 | 섹션 경계 청킹이라 **오버랩 불필요** |
| **리랭킹 (크로스인코더)** | 후보를 질문과 함께 재채점 | 정밀도 대폭↑, 느려서 사전 필터된 집합에만 적용 | ✅ **채택 (2026-09-07)** — ms-marco-MiniLM-L-6 int8 (fastembed, `retrieval/reranker.py`). Pi 실측 +234MB·10쌍 ~1s. 영어 전용으로 충분(재작성이 영어화). 게이트 필수: 로짓 ≥0인 후보만 승격, 미달 시 hybrid 순서 유지 — 무게이트는 메타 질문("Who are you?")에서 EN 12→7 붕괴. 앵커 폴백 쿼리는 스킵(주제어가 없어 노이즈 채점). 전체 파이프라인 EN 12/12 · KO r@1 14/14 |
| **벡터 DB** (Qdrant, pgvector 등) | 대규모 ANN 인덱스 | — | ✅ **pgvector 채택 (2026-08-29 결정 변경)** — 성능 때문이 아니라 ① 임베딩을 배포에서 분리(증분 인제스트: 청크 내용 해시로 바뀐 것만 재임베딩·삭제 동기화) ② 하이브리드 검색을 SQL(`tsvector` + `<=>`)로 ③ 오래 쓸 RAG 기반 학습. Qdrant 대신 pgvector: 컨테이너 하나, 백업 하나, 메타데이터 JOIN. 그래프 엣지는 O(n²)라 sync 끝에 전체 재계산 |
| **Late chunking** (Jina) | 문서 전체를 먼저 임베딩 후 청크 풀링 | BEIR 이득, 문서 길수록 커짐 | ❌ 장문서용 — 해당 없음 |
| **ColBERT / late interaction** | 토큰 단위 다중 벡터 매칭 | 정밀도↑, 저장량 수십 배 | ❌ 과함 |
| **질문 재작성 / HyDE** | 멀티턴에서 후속 질문을 독립 질문으로 재작성 | 멀티턴 RAG 정확도↑ | 🤔 **후보** — "그거 더 알려줘" 류 후속 질문 검색이 약해지면 도입 (Haiku로 재작성 1콜) |

### 임베딩 모델 (2026-08-29 교체)

| 항목 | 값 |
|---|---|
| 모델 | **`Xenova/paraphrase-multilingual-MiniLM-L12-v2-q8`** — sentence-transformers 다국어 MiniLM-L12의 **int8 ONNX**. fastembed 카탈로그에 없어 `chat/embedding.py`의 `CUSTOM`에 등록(add_custom_model) |
| 이전 | `BAAI/bge-small-en-v1.5` (영어 전용, 65MB). 한국어 질문 recall@4 64%라 교체 |
| 차원 / 크기 | **384**(동일 → 스키마 무변경) / 118MB, mean pooling, L2 정규화 |
| 런타임 | fastembed → onnxruntime CPU. peak RSS 622MB (bge 268MB, 원본 fp32 830MB) |
| 언어 | 50+개 언어, 한국어 포함. 질문(KO) → 문서(EN) cross-lingual 검색 |
| 파일 위치 | `/tmp/fastembed_cache/` — Dockerfile이 `ARG EMBED_MODEL`로 빌드 시 다운로드(`python app/chat/embedding.py <model>`), 같은 값이 런타임 기본값 |
| 쓰이는 곳 | ① ingest: `embed_passages` → `rag_chunks.embedding` ② 요청: `embed_query` → pgvector `<=>` |
| 평가 | `scripts/eval_retrieval.py` + `scripts/golden_set.json` (EN 12 / KO 14) — 모델·청킹 바꿀 때마다 같은 숫자로 비교 |

- 저장과 검색은 **반드시 같은 모델**. `rag_chunks.model` 컬럼 + 해시에 모델명이 들어가서 `EMBED_MODEL`을 바꾸면 다음 시작 때 전부 자동 재임베딩
- 단 **차원이 바뀌면** `vector(384)` 컬럼·HNSW 인덱스 마이그레이션이 먼저 필요 (`chat/models.py EMBED_DIM`, 0002 참고)
- bge 계열은 query prefix 관례 → fastembed의 `query_embed`/`passage_embed`를 쓴다 (직접 `embed()` 쓰지 말 것)
- bio 문서는 passage를 질문 형태로 보강해 검색률을 올림 ("Who are you? Who is Jae Hong Lee? …" — ingest.py `passage_text`)

**골든셋 비교 (2026-08-29, 실제 코퍼스 30청크)**

| 모델 | EN r@1 / r@4 | KO r@1 / r@4 | 질문 1개 | peak RSS |
|---|---|---|---|---|
| bge-small-en-v1.5 (이전) | 92% / 100% | 43% / 64% | — | 268MB |
| multilingual-MiniLM-L12 fp32 | 83% / 100% | 79% / 93% | 9ms | 830MB |
| **multilingual-MiniLM-L12 int8 (채택)** | 83% / 100% | 93% / 93% | 2ms | **622MB** |

- 양자화 품질 손실 없음. recall@4는 동일 100%. **EN recall@1 손실 2건 중 하나가 "What did you build with k-means?"** —
  토크나이저가 `k-means`를 `k / - / me / ans`로 쪼개 개념을 못 잡고 "build"가 cogsAndGears("translated … into an interactive
  experience")에 끌림 (0.320 vs 0.299). `kmeans`·"k-means project"는 정상. top-4엔 들어가므로 Claude 답변엔 영향 없고
  추출식 폴백만 틀림 → **하이브리드 검색(정확 토큰 매칭)이 고칠 대표 케이스** → §2.6에서 해결(EN 12/12). `scripts/eval_retrieval.py`가 miss@1도 출력
- fp32 원본(+560MB)은 2GB Pi에 불가 → int8(+354MB)로. 예산 ≈ 250 + 1.1GB + 150 = 1.5GB/1.8GB, backend mem_limit 1300m
- 남은 KO 실패 1건 "일러스트 작품 보여줘": visualArtPortfolio 본문 청크 0개 → 콘텐츠 보강으로 해결
- 대안으로 검토했던 것: Haiku 질문 재작성(메모리 0, API 의존) → 멀티턴 후속 질문 재작성 용도로 보류. `bge-m3`(1024-d)는 fastembed 0.8 미지원
- 되돌리기: `EMBED_MODEL=BAAI/bge-small-en-v1.5` (Dockerfile ARG 동일) → 해시가 바뀌어 다음 시작에 자동 재임베딩

### 배포 전 실측 — 임베딩 배치가 메모리를 정한다 (2026-08-30)

프로덕션 compose를 arm64 이미지로 Mac에서 그대로 띄워 보니 백엔드 RSS가 **1.25 GB**(한도 1.27 GB에 밀착). 모델을 bge-small로 바꿔도 1.25 GB —
모델이 아니었다. 단계별로 재 보니 모델 로드 491 MB(MiniLM int8; bge 184 MB), 패시지 8건 578 MB, **코퍼스 40건을 한 배치로 넣는 순간 1.7 GB**
(bge 1.3 GB): fastembed 기본 batch 256 = 전체를 onnxruntime 한 번에, ORT 아레나는 그 피크로 커진 뒤 안 줄어든다. 배치 8 → 822 MB, 4 → 665,
2 → 584, **1 → 541 MB이고 오히려 가장 빠름**(1.3 s vs 1.7 s — CPU 추론은 배칭 이득이 없다). `embedding.EMBED_BATCH = 1`. 풀스택(pgvector·Redis·
nginx) 실측: backend 575 MB · db 25 · redis 10 · web 12 → Pi 기본 사용 ~380 MB를 더해 ≈ 1.0 GB / 1.8 GB, 스왑 없이 들어간다. 로드맵의
"스왑 쓰면 bge-small로 회귀"는 필요 없어짐 — 재작성이 실패해도 한국어를 받는 MiniLM을 유지.

## 2.6 하이브리드 검색 (dense + 키워드) — 2026-08-29

동기: 다국어 int8 모델이 "k-means"를 k/-/me/ans로 쪼개 "What did you build with k-means?"의 1위가 cogsAndGears(0.314 vs 0.291)였고,
후속 질문 앵커가 그 틀린 1위를 다음 턴에 물려받았다. 정확 토큰 매칭이 보완할 영역.

### 구성
| | Postgres (프로덕션) | MemoryStore (SQLite 폴백·테스트·평가) |
|---|---|---|
| 인덱스 | `rag_chunks.tsv = to_tsvector('english', passage)` 생성 컬럼 + GIN (마이그레이션 0004) | 파이썬 BM25 (k1 1.2, b 0.75), `apply()` 뒤 지연 재생성 |
| 질의 | `to_tsquery('english', 'a | b | c')` OR, `ts_rank_cd`, 문서별 최고 청크 `DISTINCT ON` | 같은 토크나이저 → BM25, 문서별 최고 청크 |

토크나이저(`store.words` / `store.terms`)는 PG `english` 설정을 흉내낸다(스톱워드 + Porter 1a/1b). 결정 세 가지:
1. 하이픈 복합어는 통째 **+ 조각** ("k-means" → k-means, k, means). PG의 `k-mean <-> k <-> mean` 구문 검색만으로는
   본문의 "KMeans"/"k clusters"를 못 맞춘다 — 코퍼스에 literal "k-means"가 없다
2. 라틴/한글 경계 분리 ("k-means로" → k-means, 로): 한국어 질문 속 영어 이름
3. 질문용 동사·필러 스톱워드 (tell show use make anything one …): 한 포스트에만 있는 "tell", "living"(↔ live demo)이
   단독 히트로 임베딩 1위를 뒤집었음

### 융합: RRF가 아니라 점수 합
9문서 코퍼스에서 dense 후보 20개는 곧 전체 → RRF에선 순위 차가 1/61 vs 1/66으로 평평하고, 키워드 리스트 **소속** 자체가
한 칸(1/61)을 통째로 준다. 앵커 질의가 0.643 vs 0.274로 압도해도 RRF는 그 크기를 버린다("초기화 방법은 뭐였어?" 실패).
한 모델의 코사인은 질의 간 비교 가능하므로:

    final = cos(q) + 0.3·cos(q + 이전 턴 1위 제목) + 0.1·(kw / kw_max)        # hybrid.rank(fusion="score")

- **키워드 게이트 0.6**: 질문 단독 코사인이 최고의 60% 미만인 문서는 키워드 히트를 무시 — dense가 recall, 키워드가 precision(리랭커 역할).
  게이트는 질문 단독 코사인만 본다: 앵커 질의엔 제목이 들어가 앵커 문서 점수가 부풀고, 그걸 기준으로 삼으면 주제 전환이 막힌다
- **앵커 가중치 0.6 → 0.3**: 같은 이유로 앵커 문서는 항상 +0.36을 받았고, 그러면 주제 전환(B)이 3/5로 무너진다
- 인용 청크: 문서를 가장 높이 올린 랭킹의 청크, 동점이면 키워드 히트(질문의 단어가 그대로 있는 청크)

### 측정 (`scripts/eval_retrieval.py --sweep`, r@1 / r@4)
| 설정 | EN (12) | KO (14) | A (7) | B (5) | D (2) |
|---|---|---|---|---|---|
| 이전 프로덕션: RRF ctx 0.6, 키워드 없음 | 10 / 12 | 13 / 13 | 4 / 7 | 5 / 5 | 2 / 2 |
| RRF + 키워드 0.5 (게이트 0.6) | 11 / 12 | 13 / 13 | 6 / 7 | 5 / 5 | **1** / 2 — 'fastest'가 kmeans 본문에 |
| 점수 합 ctx 0.3, 키워드 0 | 10 / 12 | 13 / 13 | 6 / 7 | 4 / 5 | 1 / 2 |
| **점수 합 ctx 0.3, 키워드 0.1 — 채택** | **12** / 12 | 13 / 13 | **7** / 7 | **5** / 5 | **2** / 2 |
| 〃 키워드 0.05 ~ 0.15 | 12 | 13 | 7 | 5 (0.05는 4) | 2 |
| 점수 합 ctx ≥ 0.4 | 12 | 13 | 7 | **3** / 5 | 2 |
| 〃 게이트 0 | 11 | 13 | 7 | 5 | 2 |
| 〃 앵커 질의도 키워드 검색 | 12 | 13 | 7 | **3~4** / 5 | 2 |
| PgVectorStore(tsvector), 채택 설정 (`--pg`) | 12 | 13 | 7 | 5 | 2 — 메모리 BM25와 동일 |

남은 실패 1건: "일러스트 작품 보여줘" — visualArtPortfolio 본문 청크 0개(콘텐츠). 질의당 메모리 1–2 ms, PG 7–9 ms
(dense 2회 + 키워드 1회). 라이브 API 3턴 확인: k-means → "How did you initialise the centroids?" → "Have you used XGBoost?" 모두 정답.

### 한계·메모
- `ts_rank_cd`엔 IDF가 없다: "illustration work"의 'work'가 모든 포스트에 걸려 PG 점수는 smartfactory 0.3 > visualArt 0.2
  (BM25는 반대). 게이트·정규화 덕에 최종 순위는 같았지만 코퍼스가 커지면 재검토 (`ts_rank_cd(…, 32)` 정규화 또는 파이썬 BM25로 통일)
- 한국어는 조사가 붙은 채 토큰이 되어(만들었어, 방법은) 키워드가 거의 안 걸린다 — 의도된 분업: 한국어 질문은 dense, 키워드는 그 안의 영어 이름
- 표본 40건 → 과적합 가능. `chat_logs`의 실제 질문으로 골든셋을 키운 뒤 재스윕. 상수는 `retrieval/hybrid.py` 상단 — 재측정 없이 바꾸지 말 것

### 골든셋 키우기 — `scripts/mine_golden.py` (2026-08-29)
골든셋의 재료는 Redis 세션(7일 휘발)이 아니라 Postgres `chat_logs`(영구, append-only). 흐름은 세 단계:
1. **mine** — `chat_logs`에서 골든셋에 없는 질문을 `golden_candidates.json`으로: 검색이 돌려준 문서(`got`), 최고 코사인, 같은 세션
   30분 안의 직전 질문(`prev` → 두 턴 케이스), 실패 힌트 플래그(`low-score` < 0.2, `fallback` Claude 답 아님, `repeat` 같은 세션에서 재질문)
2. **label** — 사람이 `expect`를 채움. `got`은 시스템의 추측일 뿐, 사람이 틀렸다고 해야 실패. 후속이면 `type` A/B/D 지정
3. **merge** — `--merge`가 라벨된 것만 언어 버킷/`followup`에 추가하고 후보 파일에서 뺌 → `eval_retrieval.py --sweep` 재측정

Pi에선 컨테이너 파일이 휘발이라 `docker compose exec -T backend python scripts/mine_golden.py --out -`로 stdout에 받아 로컬에 저장.
후보 파일은 gitignore(작업 파일), 골든셋만 커밋.

## 2.12 리랭커 + 1위 문서 전문 + 1인칭 우선 (2026-09-07)

발단은 프로덕션 로그: "폰트 작업은 한게 없어?"에 검색이 Visual Art Portfolio를 1위, Gill Sans를 4위로 놓았고(답변 모델이
구제), "Gill Sans 더 자세히"의 답이 서체 백과사전 발췌처럼 읽혔다(본문 6청크 중 5개가 서체 역사, "내가 만든" 얘기는 141자).
셋을 한 묶음으로:

- **크로스인코더 리랭커** (`retrieval/reranker.py`, ms-marco-MiniLM-L-6-v2 int8): hybrid 상위 10개 문서의 인용 청크를
  재채점해 문서 순서 결정. **게이트 ≥0 필수** — 프로토타입은 3개 실패 케이스를 전부 1위로 고쳤지만, 무게이트 골든셋에선
  EN 12/12→7/12 붕괴("Who are you?" 같은 메타 질문은 모든 쌍이 저점인데 그 노이즈로 재정렬함). 게이트를 넘는 후보만
  승격하고 나머지는 hybrid 순서 유지 → 회귀 0. **앵커 폴백 쿼리는 스킵** — "Tell me more about it"엔 주제어가 없어
  크로스인코더가 채점할 근거가 없고, 테스트가 실제로 앵커 무력화를 잡아냄. 영어 전용 모델로 충분한 건 재작성(§2.10)이
  한국어를 먼저 영어화하기 때문이며 한글 쿼리는 스킵. Pi 실측: +234MB RSS(한도 1300m 내), 로드 16s(부팅 1회).
  `RERANK_MODEL=""`로 끔. Dockerfile이 임베딩 모델처럼 이미지에 굽는다.
  **지문 캡 320자 필수** (배포 직후 발견): 어텐션 비용이 길이에 ~제곱이라 실전 길이(평균 1,242자) 10쌍이 Pi에서
  14s — 프로덕션 retrieval_ms 4–7s로 관측됨. 320자 캡으로 0.86s, 골든셋 동일(제목·헤딩·첫 문장이 주제를 다
  담고, post-writing-guide가 첫 문장에 답을 두게 함). 짧은 지문으로 잰 사전 벤치가 함정이었다 — 실측은 실물로.
- **1위 문서 전문** (`prompts.build_context`): 최대 포스트가 ~11KB ≈ 3k tok라 부모-문서 검색을 온전히 — 1위는 전 섹션
  (제목 유지), 2–4위는 summary+발췌 유지(주연 희석 방지). A/B(리랭커 동일): "그 영상 어떻게 만든 거예요?"에 발췌만은
  "영상이 아닌데"라고 오답, 전문은 스톱모션 제작 과정을 정답. 질문당 +~3k 입력 토큰 ≈ +$0.003 (Haiku).
- **1인칭 우선 프롬프트 한 줄**: "You are the maker, not an encyclopedia — lead with what you made." 전문이 준
  making-of 재료와 결합해 "I printed them, cut each one out by hand"로 답이 시작됨.

전체 파이프라인(hybrid + rewrite + rerank) 골든셋: EN 12/12 · KO r@1 14/14 · FU-A 11/11 · B 5/5 · D 2/2 — 역대 최고.
남은 미스는 재작성 출력 변동(§2.10) 계열뿐. 교훈: 리랭커는 "어느 문서가 1위냐"를, 전문은 "1위에서 무엇을 말할 수 있냐"를
고친다 — 대체재가 아니라 보완재.

## Sources

- [Firecrawl — Best Chunking Strategies for RAG in 2026](https://www.firecrawl.dev/blog/best-chunking-strategies-rag)
- [Airbyte — RAG Document Chunking: 6 Best Practices](https://airbyte.com/agentic-data/ag-document-chunking-best-practices)
- [Atlan — Chunking Strategies for RAG: Trade-offs](https://atlan.com/know/chunking-strategies-rag/)
- [Databricks — Ultimate Guide to Chunking Strategies](https://community.databricks.com/t5/technical-blog/the-ultimate-guide-to-chunking-strategies-for-rag-applications/ba-p/113089)
- [CallMissed — RAG Best Practices 2026: Chunking, Reranking, Hybrid Search](https://www.callmissed.com/en/blog/rag-best-practices-2026)
- [Meilisearch — 9 Advanced RAG Techniques (2026)](https://www.meilisearch.com/blog/rag-techniques)
- [DigitalApplied — RAG Chunking Strategies: 2026 Retrieval Playbook](https://www.digitalapplied.com/blog/rag-chunking-strategies-2026-retrieval-quality-playbook)
- [Contextual RAG System with Hybrid Search and Reranking (구현 예)](https://github.com/chatterjeesaurabh/Contextual-RAG-System-with-Hybrid-Search-and-Reranking)
- [DEV — RAG Is Not Dead: Advanced Retrieval Patterns 2026](https://dev.to/young_gao/rag-is-not-dead-advanced-retrieval-patterns-that-actually-work-in-2026-2gbo)
- [Atlan — Knowledge Graph vs RAG: When Each One Wins (2026)](https://atlan.com/know/knowledge-graphs-vs-rag-for-ai/)
- [Awesome-GraphRAG — 서베이/논문/프로젝트 큐레이션](https://github.com/DEEP-PolyU/Awesome-GraphRAG)
- [nano-graphrag — 경량 GraphRAG 대안 분석](https://gonamlui.com/blog/brief-breakdown-of-nano-graphrag-a-lightweight-alternative-to-graphrag)
- [Medium — GraphRAG vs HippoRAG vs PathRAG vs OG-RAG 아키텍처 선택](https://medium.com/graph-praxis/graphrag-vs-hipporag-vs-pathrag-vs-og-rag-choosing-the-right-architecture-for-your-knowledge-graph-a4745e8b125f)
- [Anthropic — Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval)
