# Chapter 03 · AI 모델 서비스 연동

11주차 발표 슬라이드 17~29. 서비스에서 AI에 맡길 작업을 고르고, 선택한 제공사의 공식 예제로 시작하는 방법을 다룬다. 사례는 FoodMap의 맛집 제보 요약이다. 가상 제보와 예상 결과로 요청·응답 구조를 설명한다. [발표 덱](../index.html#/17) · [슬라이드 설계서](slide-design.md#chapter-03-개정-설계)

## 첫 API 호출을 준비하는 순서

1. **작업과 결과 정의** — 사용자가 보내는 데이터 한 건과 화면에 표시할 결과를 적는다. 예를 들어 ‘긴 제보를 한 문장으로 요약’에서는 제보 원문과 요약 문장이 한 쌍이다.
2. **모델과 공식 예제 선택** — 지원하는 입력과 출력 형태가 작업에 맞는지 확인한다. 실제로 쓸 입력과 비슷한 샘플로 모델별 품질, 응답 시간, 사용 요금을 비교한다. [OpenAI 모델 선택](https://developers.openai.com/api/docs/guides/model-selection) · [Gemini 모델 목록](https://aistudio.google.com/docs/models)
3. **서버 환경에서 확인** — API 접근과 요금 조건을 확인한다. 선택한 SDK의 안내에 따라 패키지, 환경변수, 모델 ID를 맞춘다. 가상 입력 한 건으로 응답을 확인한 뒤 서비스 서버의 요청 처리 코드에 연결한다. [OpenAI 개발자 시작 문서](https://developers.openai.com/api/docs/quickstart) · [Gemini API 시작 문서](https://aistudio.google.com/docs/get-started) · [Vercel AI SDK 제공사·모델](https://ai-sdk.dev/docs/foundations/providers-and-models)

## 연동 전 확인할 사항

| 항목 | 확인할 내용 |
| --- | --- |
| 요청 | 브라우저는 서비스 서버만 호출. 서버에서 사용자 권한과 전달할 데이터 범위를 확인. 제공사 키는 서버 환경에 보관. 모델이 할 일은 개발자 지시로, 처리할 원문은 입력으로 전달. |
| 응답 | 한 문장은 텍스트로, 화면에서 각각 사용할 값은 항목별 형식으로 반환. 형식 검사와 원문에 근거한 결과인지의 확인을 별도 기준으로 적용. |
| 실패 | 잘못된 입력과 외부 호출 오류를 구분. 화면에는 원문과 필요한 안내를 표시. 승인·게시 권한은 서비스 서버와 관리자에게 유지. |
| 사용량 | 호출 횟수와 입력·출력 사용량을 확인. 사용량에 따라 입력 길이, 최대 출력 길이, 일정 시간 내 호출 횟수를 제한. |

[API 키 보관 지침](https://developers.openai.com/api/docs/guides/production-best-practices) · [Gemini API 키](https://aistudio.google.com/docs/api-key) · [OpenAI 구조화 출력](https://developers.openai.com/api/docs/guides/structured-outputs) · [OpenAI 요금표](https://developers.openai.com/api/docs/pricing) · [Gemini 요금표](https://aistudio.google.com/docs/pricing)

## 프로젝트 요구에 따른 확장

- **긴 응답을 생성하는 동안 첫 부분을 표시** — 스트리밍을 고려한다. 첫 부분이 보이는 시점과 전체 응답이 끝나는 시점을 구분한다. [OpenAI 스트리밍](https://developers.openai.com/api/docs/guides/streaming-responses) · [SSE 표준](https://html.spec.whatwg.org/multipage/server-sent-events.html)
- **서비스 자료를 바탕으로 답변** — 관련 자료를 조회한 뒤 질문과 함께 모델에 전달하는 검색 증강 생성(RAG)을 고려한다. 공개 여부나 사용자의 열람 권한을 검색 단계에서 확인한다. 문구가 달라도 의미가 가까운 자료를 찾는 데 벡터 검색과 Supabase pgvector를 활용할 수 있다. [Supabase 의미 검색](https://supabase.com/docs/guides/ai/semantic-search) · [Supabase 행 수준 보안](https://supabase.com/docs/guides/database/postgres/row-level-security)
- **반복되는 긴 입력의 비용 관리** — 실제 입력 길이와 사용량을 측정하고, 선택한 API의 캐시 적용 조건을 확인한다. [OpenAI 프롬프트 캐싱](https://developers.openai.com/api/docs/guides/prompt-caching) · [Gemini 컨텍스트 캐싱](https://aistudio.google.com/docs/caching)

이전 기술 조사 기록은 [11주차 통합 조사](topic-research.md)에 있다.

## RAG 첫 구현 · 화면 28

1. 공개 식당 정보와 승인된 제보에서 답변에 필요한 필드를 정한다. FoodMap 예시는 식당 ID, 위치, 혼밥 태그, 제보 문장을 사용한다.
2. 화면에서 선택한 지역과 태그로 서버에서 SQL 조회를 수행한다. 결과가 비면 안내 응답으로 종료한다. 조회된 기록이 있으면 질문과 함께 모델에 전달한다. 서버는 조회한 식당 ID로 상세 링크를 만든다. [PostgreSQL의 테이블 조회](https://www.postgresql.org/docs/current/tutorial-select.html) · [Supabase RAG 권한 설정](https://supabase.com/docs/guides/ai/rag-with-permissions)
3. 관련 공개 자료를 찾았는지와 모델이 그 자료에 맞게 답했는지를 따로 확인한다. 일치하는 공개 자료가 없는 경우와 비공개 자료만 일치하는 경우에도 안내 응답이 나오는지 시험한다.
4. 조건 필터나 키워드로 자유 문장의 의미를 충분히 찾기 어려울 때 벡터 검색을 고려한다. 긴 문서는 문단별로 나누고, 질문과 자료에 같은 임베딩 모델을 사용한다. 원문 수정이나 삭제를 검색용 자료에도 반영한다. [Supabase 의미 검색](https://supabase.com/docs/guides/ai/semantic-search) · [임베딩 갱신](https://supabase.com/docs/guides/ai/automatic-embeddings)
