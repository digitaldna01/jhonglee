# 다음 단계 조사 — 전체 코퍼스 컨텍스트, 톤, LangGraph·Neo4j 판정

> [RAG 설계 노트 목차](README.md)로 돌아가기 · 절 번호(§)는 분할 전 그대로.

## 2.13 다음 단계 조사 — 검색을 줄이고 톤을 풀기 (2026-10-28)

발단: 주인 판단으로 답변이 기준 미달 — 어투가 딱딱하고, 근거로 고르는 자료가 가끔 빗나간다. LangGraph·Neo4j 도입도
검토 대상으로 올라옴. 조사 결론은 **더 큰 프레임워크가 아니라 더 단순한 구조**.

**전제 실측.** 코퍼스는 문서 15개, corpus.json 76,413자(EN 블록만 읽으니 약 2만 토큰). 2026년 "표준 RAG"(하이브리드 +
리랭커 + 질문 재작성 + 청크 문맥화)는 이미 전부 구현돼 있다(§2.6·§2.10·§2.12). "인증된 최신 방법" 같은 것은 없고,
업계 프레이밍은 "context engineering" — RAG는 그 안의 한 부품.

| 후보 | 이득이 나는 곳 | 이 사이트 판정 |
|---|---|---|
| **전체 코퍼스를 컨텍스트에** (cache-augmented generation, 프롬프트 캐시) | 코퍼스가 컨텍스트에 들어가는 규모 | ✅ **1순위 실험.** 남은 미스가 전부 검색 쪽(재작성 변동 §2.10, 한글 질의 리랭커 스킵, 인덱스 문서 1위 탈취)이라 검색을 없애면 같이 사라짐. "XGBoost 쓴 프로젝트는?" 같은 관계 질문도 모델이 15개를 다 보고 답함. 재작성 1콜(+0.5–1 s)·리랭커(Pi ~1 s, +234 MB) 제거. 비용: Haiku 5.5 입력 $0.10/MTok이면 캐시 없이도 질문당 ≈$0.002(현행 Haiku 4.5보다 쌈). 한계: 코퍼스가 ~10만 토큰을 넘으면 재검토, 검색 골든셋 대신 답변 판정이 주 지표가 됨, 그래프 엣지용 임베딩은 남음(CI로 옮길 수 있음) |
| **search_result 블록 + citations** (Claude API) | 출처 표시 | ✅ 위와 함께. 섹션마다 `search_result` 블록으로 넣으면 문장별 인용이 돌아와 출처 카드가 "검색 순위"가 아니라 "답이 실제로 쓴 섹션"이 됨. citations는 블록마다 켜야 함(기본 꺼짐) |
| **프롬프트 v4** — 규칙 목록 → 페르소나 + 예시 답변 | 어투 | ✅ v3의 "모든 문장이 문서를 재진술"·"2–4문장"이 딱딱함의 원인으로 보임. 근거를 인용 구조가 맡으면 "사실은 문서에서, 인사·리액션·연결 말은 자기 말로"로 풀 수 있음. 최신 모델은 지시를 문자 그대로 따라서 규칙이 많을수록 품질이 떨어진다는 것이 Anthropic 가이드의 입장. 주인 말투의 예시 답변 3–5개가 필요 |
| **모델 교체** | 어투 | 🤔 측정 후. 후보: Haiku 5.5($0.10/$0.50), Sonnet 5.5($2/$10 — 캐시된 코퍼스로 답변당 ≈$0.006, 전역 상한 500/일이면 하루 최대 ≈$3), OpenAI(주인 제안: 자연어 답변이 낫다는 평판 — `CHAT_PROVIDER=openai`로 비교 가능, 2026-10-28 구현). Haiku 5.5는 adaptive thinking이 기본 켜짐(채팅은 effort `low`), `temperature` 불가 |
| **LangGraph** | 다단계·모호 질문, 재검색 루프 | ❌ 질문 대부분이 프로젝트 하나에 대한 단발 질문. 같은 파이프라인을 의존성 더 붙여 다시 쓰는 셈이고 에이전트형은 답변당 검색 1–6회라 지연↑. 루프가 필요해지면 Claude tool use로 충분(backend-architecture "RAG 프레임워크" 결정 유지) |
| **Neo4j / GraphRAG** | 관계·다중 홉 질문 | ❌ 2026 비교 연구에서 관계 질문엔 이기고 사실형 질문엔 짐 — 포트폴리오 질문은 대부분 사실형. 결정적으로 Neo4j 공식 최소 메모리 2 GB인데 Pi 전체가 2 GB(백엔드만 634–690 MB). 관계는 전체 코퍼스 컨텍스트가 대신하고, 명시 관계가 필요하면 frontmatter `relations`(§4 P2)를 Postgres에 |

**실험 순서 (브랜치에서, 하루 규모).** ① 플래그로 "전체 코퍼스 + search_result + 캐시" 경로를 만들고 Haiku 5.5·Sonnet 5.5·
OpenAI 후보를 현행과 `judge_answers`(27문항, 회당 ≈$0.55) + 수동 질문지로 비교 ② 프롬프트 v4(페르소나 + 예시, 잡담 허용)를
루브릭에 "사람처럼 들리는가"를 더해 판정 ③ 채택되면 챗 경로에서 재작성·리랭커를 빼 Pi 메모리 회수, 이 절에 실측 기록.
판정관이 Claude라 Claude 답변 쪽으로 기울 수 있음 — 제공사 비교에선 사람 판정 몇 건을 같이 볼 것.

출처: [Search results (Claude docs)](https://platform.claude.com/docs/en/build-with-claude/search-results) ·
[Anthropic Citations API (Simon Willison)](https://simonwillison.net/2025/Jan/24/anthropics-new-citations-api/) ·
[Don't Do RAG — cache-augmented generation](https://arxiv.org/abs/2412.15605v1) ·
[RAG vs CAG 2026](https://futureagi.com/blog/rag-vs-cag-cache-augmented-generation-2026/) ·
[RAG vs long context 2026](https://alexcloudstar.com/blog/rag-vs-long-context-2026/) ·
[When does Graph RAG pay off? (Lund, 2026)](https://lup.lub.lu.se/student-papers/record/9239602/file/9239606.pdf) ·
[GraphRAG-Bench](https://arxiv.org/abs/2506.05690v3) · [CypherBench](https://arxiv.org/pdf/2412.18702) ·
[Neo4j Kubernetes 구성(최소 2 GB)](https://neo4j.com/docs/operations-manual/2026.06/kubernetes/configuration/) ·
[Neo4j 메모리 구성](https://neo4j.com/docs/operations-manual/current/performance/memory-configuration/index.html) ·
[Agentic RAG (Qdrant)](https://qdrant.tech/articles/agentic-rag/index.md) · [Beyond basic RAG](https://chelseaai.substack.com/p/beyond-basic-rag) ·
[Context engineering for RAG agents (Atlan)](https://atlan.com/know/context-engineering/context-engineering-for-rag-agents/)
