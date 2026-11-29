# Chapter 03 자료 수집·정리: AI 모델(OpenAI · Gemini) 서비스 연동

조사 기준일: **2026년 11월**  
핵심 방향: 9~10주차의 'AI 코딩 에이전트(개발 도구)'와 구분해, **2026년 11월 현재 내 웹 서비스 기능으로 OpenAI · Google Gemini(· Claude)를 연동할 때 가장 대중화된 공식 SDK, Vercel AI SDK, 구조화 출력, SSE 스트리밍, Supabase `pgvector` RAG, 비용·안전 통제**를 정리한다.

---

## 1. 챕터 강의 목표

- 브라우저 직접 호출이 아닌 **백엔드 서버 경유 AI API 연동 구조**가 왜 필수인지 이해한다.
- **OpenAI(`openai` SDK)**와 **Google Gemini(`@google/genai` SDK)**, 그리고 2026년 TypeScript/React 풀스택에서 널리 쓰이는 **Vercel AI SDK(`ai`)**를 이용해 서비스 기능을 구현하는 방법을 익힌다.
- 실무 서비스에 필수인 **구조화 출력(Structured Outputs)**, **실시간 스트리밍(SSE)**, **Supabase `pgvector` RAG**, 그리고 **비용·지연(프롬프트 캐싱)·Rate Limit·출력 검증**을 설계할 수 있다.

---

## 2. 선행 회차 연결

- **7주차**: PostgreSQL · Supabase 및 임베딩/벡터 유사도 검색 개요
- **8·10주차**: Express API 서버 구조, `.env` / `SERVER_SECRET` 비밀정보 격리, 간접 프롬프트 인젝션과 출력 검증(가상 AI 제보 요약기 위협 모델)
- **9주차 · 10주차 리뷰**: 토큰·컨텍스트 윈도·도구 호출 원리 및 제공자별 모델 특성 비교

---

## 3. 2026년 현재 대중화된 서비스·기술 조사 결과

### 3-1. 서버 경유 연동 원칙과 2026년 주요 모델 · SDK 생태계
- **원칙**: React 클라이언트에서 AI API를 직접 호출하면 API 키가 노출되어 요금 탈취·무단 호출 위험 발생 → **Express 서버**가 사용자 인증·입력 검증·Rate Limit을 먼저 검사한 뒤 외부 AI API 호출.
- **2026년 11월 3대 모델 및 공식 SDK**:
  | 제공자 | 대표 모델 라인업 (2026-11 기준) | 공식 Node/TS SDK 및 핵심 API | 특징 |
  | --- | --- | --- | --- |
  | **OpenAI** | `GPT-6.2 Astra` / `Sol` 등 (경량·추론 티어 구분) | `openai` → **`client.responses.create()`** | 기존 Chat Completions에서 Responses API로 전환; 서버 상태(`previous_response_id`)·내장 도구·엄격한 JSON 스키마 지원 |
  | **Google Gemini** | `Gemini 4 Carbon` / `Neon` / `Argon` 등 | **`@google/genai`** → **`ai.models.generateContent()`** | 1M+ 대용량 컨텍스트, 네이티브 멀티모달(이미지·오디오·영상), 명시적 Context Caching |
  | **Anthropic Claude** | `Claude Fable 5.2` · `Opus 5.5` · `Sonnet 5.5` | `@anthropic-ai/sdk` → `client.messages.create()` | 클라이언트(우리 서버) 주도 도구 루프, 지시 준수·코딩·추론 투명성 강점 |

- **풀스택 웹 개발의 대중적 통합 추상화 — Vercel AI SDK (`ai`)**:
  - `@ai-sdk/openai`, `@ai-sdk/google`, `@ai-sdk/anthropic`, `@ai-sdk/react` 조합으로 **단일 코드(`generateText`, `streamText`, `Output.object`)** 에서 모델 제공자만 교체 가능해 2025~2026년 TypeScript/Node/React 웹 개발에서 가장 널리 사용됨.

### 3-2. OpenAI & Gemini 기본 연동 및 구조화 출력(Structured Outputs)
- **왜 구조화 출력이 핵심인가**: 자연어 응답에 설명 문구나 마크다운 코드펜스가 섞이면 `JSON.parse()`가 실패해 UI가 깨짐 → **토큰 샘플링 단계에서 JSON Schema 준수를 강제**하는 방식이 표준.
- **구현 방식 비교**:
  1. **OpenAI (`openai` SDK — Responses API)**:
     `client.responses.create({ model, input, text: { format: zodResponseFormat(Schema, 'name') } })` (`strict: true`, `additionalProperties: false` 자동 처리)
  2. **Google Gemini (`@google/genai` SDK)**:
     `ai.models.generateContent({ model, contents, config: { responseMimeType: 'application/json', responseSchema: { type: Type.OBJECT, ... } } })`
  3. **Vercel AI SDK (`ai` + `zod`)**:
     `generateText({ model: google(...) 또는 openai(...), instructions, prompt, output: Output.object({ schema }) })`
- **필수 방어**: 모델 응답 파싱 후에도 서버에서 Zod 검증 및 비즈니스 규칙(예: 허용된 카테고리 목록) 재확인 + 실패 시 폴백 처리.

### 3-3. 실시간 스트리밍(SSE)과 비동기 처리
- **Server-Sent Events (SSE)**:
  - 긴 응답을 한 번에 기다리지 않고 생성되는 토큰을 즉시 클라이언트에 전달해 **첫 토큰 지연(TTFT)** 체감 단축.
  - OpenAI Responses API (`stream: true`, `response.output_text.delta` 이벤트) / Gemini (`ai.models.generateContentStream`, `chunk.text` 순회) / Vercel AI SDK (`streamText`, `partialObjectStream`).
  - 구조화 JSON을 스트리밍할 때는 조각을 누적한 뒤 스트림 완료 시점에 `JSON.parse()` 수행.
- **비동기 작업 분리**: 수십 초 이상 걸리는 대량 분석·배치는 HTTP 요청을 붙잡지 않고 작업 큐로 넘긴 뒤 상태 조회/알림으로 처리.

### 3-4. 서비스 데이터 기반 답변: RAG와 Supabase `pgvector`
- **2026년 가장 대중적인 RAG 아키텍처**: 별도 전용 벡터 DB(Pinecone 등)를 추가 운영하기 전에, 기존 서비스 DB인 **Supabase(PostgreSQL)의 `pgvector` 확장**을 활용하는 패턴이 주류.
- **동작 흐름**:
  1. **적재(Ingestion)**: 맛집 소개·메뉴·리뷰 텍스트를 임베딩 모델(`text-embedding-3-small` Matryoshka 차원 축소 또는 Gemini Embeddings)로 벡터 변환 후 Postgres 테이블에 저장(**HNSW 인덱스**).
  2. **검색(Retrieval)**: 사용자 질문을 임베딩해 코사인 유사도(`<=>`) + Postgres 전문 검색(`to_tsvector`) 하이브리드 검색 + **RLS(행 수준 보안)** 로 권한에 맞는 행만 추출.
  3. **생성(Generation)**: 검색된 근거 문서를 시스템/컨텍스트 프롬프트에 주입하고 모델이 출처와 함께 답변 생성.

### 3-5. 운영 시 필수 통제: 비용 · 지연 · 보안
- **비용·지연 최적화**:
  - **프롬프트 캐싱 (최대 85~90% 입력 비용 절감)**: OpenAI(접두사 자동 캐싱) / Anthropic(`cache_control: { type: 'ephemeral' }` 명시) / Gemini(서버 측 Context Caching 리소스 등록)
  - **모델 티어 라우팅**: 단순 분류·태깅·요약은 `Sol`/`Neon`/`Sonnet` 같은 실속·고속 모델, 고난도 분석만 최상위 모델 사용
  - `max_output_tokens` 상한 및 요청 타임아웃(`AbortController`) 설정
- **남용 방지 및 보안 (10주차 연계)**:
  - `express-rate-limit` + 로그인 사용자별 일일/분당 호출 쿼터 제한
  - 사용자 입력(맛집 제보·리뷰 등)을 시스템 지시와 분리해 간접 프롬프트 인젝션 차단
  - AI 생성 결과는 React 텍스트 노드로 안전 출력(XSS 방지) 및 SQL 매개변수화 유지

---

## 4. 슬라이드 제작용 자료 수집 체크리스트

- [ ] 브라우저 직접 호출 vs Express AI 프록시 시퀀스 다이어그램
- [ ] OpenAI Responses API(`openai`) vs Gemini SDK(`@google/genai`) vs Vercel AI SDK(`ai`) 코드 비교
- [ ] Structured Outputs(`zodResponseFormat` / `responseSchema` / `Output.object`) 실행 예시
- [ ] Express SSE 스트리밍 흐름 도식 & 부분 청크 누적 파싱 주의사항
- [ ] Supabase `pgvector` 하이브리드 검색 + RAG 흐름 도식 및 프롬프트 캐싱·비용 통제 표

---

## 5. 참고 출처

- OpenAI Platform Docs (Responses API, Structured Outputs, Prompt Caching): https://platform.openai.com/docs/
- Google Gemini API Docs (`@google/genai` SDK, Structured Outputs, Streaming, Context Caching): https://ai.google.dev/gemini-api/docs
- Vercel AI SDK Docs (`generateText`, `streamText`, `Output.object`): https://ai-sdk.dev/docs
- Supabase `pgvector` & Hybrid Search Docs: https://supabase.com/docs/guides/ai
- Anthropic Messages API & Prompt Caching: https://docs.anthropic.com/
