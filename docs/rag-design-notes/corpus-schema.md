# 코퍼스 문서 스키마

> [RAG 설계 노트 목차](README.md)로 돌아가기 · 절 번호(§)는 분할 전 그대로.

## 1. 문서 스키마 방향 (결정됨)

**mdx 포스트가 코퍼스의 단일 소스.** `export const metadata` → YAML frontmatter로 전환하면
JS(remark-frontmatter)와 Python(python-frontmatter)이 같은 파일을 읽는다.

```yaml
---
id: kmeansVisualizer        # 파일명 = 안정 키
title: KMeans Clustering
date: 2024-09-27
kind: post                  # project | post | bio
lean: ml                    # 그래프 축: research | ml | design | art
tags: [kmeans, clustering]
stack: FastAPI · React
summary: >                  # 모델이 인용하는 1–3문장 (구 desc)
  ...
thumbnail: /images/...      # 표시 전용
medium: figure              # figure | artwork (WORK 카드 시스템)
rag:
  include: true             # 코퍼스 포함 여부
  node: true                # 그래프 노드 여부
relations:                  # 온톨로지-라이트 (§3)
  - { to: smartfactoryDashboard, rel: applied-in }
---
본문 → 섹션 단위 청킹되어 검색 대상
```

파이프라인: `posts/*.mdx + content/*.md → (npm run corpus; 로컬 수동, 배포는 CI) → corpus.json(생성물, 미커밋) → be_src 시작 시 해시 대조 → 바뀐 청크만 임베딩 → rag_chunks`.
새 글 작성 = 새 노드 + 새 검색 문서. 별도 등록 없음.

### 코퍼스 전용 문서 — `src/content/`

블로그에 안 나오지만 대화에 도움되는 지식은 `fe_src/src/content/*.md`에 둔다:

- 사이트 어디에도 렌더되지 않고, 검색·답변에만 쓰임 (`url: null`, `node` 기본 false)
- `category`가 POST/PROJECTS/BIO 외의 값(NOTE, FAQ, …)이면 소문자 kind로 그대로 통과 —
  새 문서 타입에 코드 수정 불필요
- 예: `interests.md`(관심사·취향), `faq.md`(자주 묻는 질문), `skills.md`(기술 스택 상세)
- bio만 특별 취급(컨텍스트 상시 포함); 나머지 content 문서는 일반 검색으로 걸림
- `cv.md`(2026-08-30): 연락처(이메일·GitHub·LinkedIn·Instagram)·학력·경력·연구·기타 프로젝트·논문 — 이력서 PDF에서 옮김, 전화번호는 뺌. bio에 없던 것들 — "삼성 다녔어?", "연락은 어떻게?"가
  "자료에 없음"으로 끝나던 원인. 요약은 짧게("where to reach him, where he studied…") — 처음엔 요약에 "email, GitHub, LinkedIn…"을
  나열했더니 요약 청크가 본문 섹션을 이겨 주소 없는 컨텍스트가 됐다(§2.11). 골든셋 영향: "What do you do for a living?" 1위 bio→cv(정답에 추가)
- 작성 후 `npm run corpus` 실행 필수 (출력 커밋)
- **생성 문서 하나**: 빌더가 `projectIndex`(kind `index`, `node: false`)를 덧붙임 — 검색에서는 열거 질문(목록·개수·"뭐 만들었어")에만 후보(§2.10) — 요약은 "이 사이트의 프로젝트 N개: 제목, …", 본문 한 청크는
  프로젝트당 한 줄(제목·연도·excerpt). "프로젝트 다 말해줘"는 검색 top-4로는 답할 수 없어서(§2.9 E25: "네 개"라며 셋 나열) 목록 자체가
  문서여야 하고, 손으로 쓰면 다음 글부터 낡으니 코퍼스와 함께 생성. 골든셋 영향 없음(아래) — 단 임베딩 passage에 "What have you built?"
  같은 질문형 접두어를 붙이면 "What do you do for a living?"을 빼앗아 EN 12→11이 되어 뺐다
