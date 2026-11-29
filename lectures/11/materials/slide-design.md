# 11주차 슬라이드 설계서 (개념 설명 → 실제 활용 흐름)

작성일: 2026-11-26  
표지 주제: **도메인 연결 · 검색최적화·분석 · AI 연동 · 수익화** (`Custom Domains · Search & Analytics · AI Integration · Monetization`)  
전체 구성: **표지 1 + 챕터 표지 4 + 본문 25 = 총 30장** (180분 강의 기준 · **구현 완료**)
작성 기준: [작성 하네스](../../authoring/README.md) · [1개념 1슬라이드](../../authoring/one-concept.md) · [개념 설명 본문 작성](../../authoring/body-explanation.md)

---

## 설계 원칙 및 전체 흐름

1. **초심자 친화 개념 설명 → 따라하기 가이드(`개념 → 실제 활용`)**: 각 챕터는 웹서비스 개발 초심자 관점에서 왜 필요한지·어떻게 동작하는지를 비유와 구조로 먼저 설명하고, 곧바로 메뉴·레코드·코드 단위의 따라하기 가이드로 연결한다.
2. **선수 개념 순서 보장**:
   - **1장(도메인·DNS·HTTPS)**에서 확정한 도메인과 `TXT` 레코드를 → **2장(SEO·색인 등록)**과 **4장(`ads.txt`·웹훅 URL)**에서 그대로 재사용한다.
   - **2장(Core Web Vitals·GA4·동의)**의 지표를 → **4장(AdSense CLS 방어·무효 트래픽 감시)**으로 연결한다.
   - **3장(AI API 토큰 비용·Rate Limit)**의 운영 구조를 → **4장(유료 결제 수익화)**의 동기로 연결한다.
3. **기존 회차 중복 회피**: 2주차(DNS·시맨틱 HTML·CLS), 7주차(Supabase·임베딩), 8주차(Vercel·Render·트랜잭션·중복 요청), 9~10주차(AI 에이전트·CORS·쿠키·간접 프롬프트 인젝션)의 기본 정의를 반복하지 않고 실서비스 확장 지점만 다룬다.

| 챕터 | ID | 슬라이드 범위 | 본문 장수 | 예상 시간 | 흐름 요약 |
| :---: | :--- | :---: | :---: | :---: | :--- |
| **01** | `domain-ops` | 02~10 | 8장 | 45분 | 도메인 → DNS 서버 → 웹 호스팅 → 레코드 종류 → 등록기관 구입 → Vercel·Render 연결 → HTTPS·Same-Site → 전환 후 설정 갱신 |
| **02** | `search-optimization` | 11~17 | 6장 | 45분 | SEO·AEO·GEO 개념 → SEO 메타·SPA 가이드 → AEO JSON-LD → GEO AI 봇·`llms.txt` → 구글·네이버 색인 등록 → 운영 지표 분석 |
| **03** | `ai-integration` | 18~23 | 5장 | 40분 | 서버 프록시 원리 → OpenAI·Gemini·Vercel AI SDK → 구조화 출력 → SSE·`pgvector` RAG → 비용·지연·보안 안전장치 |
| **04** | `monetization` | 24~30 | 6장 | 45분 | 수익화 모델 개념 → AdSense·`ads.txt` → SPA CLS·정책 → 토스·포트원 V2 간편결제 → 서버 승인 → 웹훅·멱등성·환불 |

---

## 실제 구현된 슬라이드 맵 (30장 · `materials/slide-map.json` 기준)

- **표지 (01)**: 11주차 표지 (`도메인 연결 · 검색최적화·분석 · AI 연동 · 수익화`)
- **Chapter 01 (`domain-ops`, 02~10)**: `domain-concept` → `dns-server-concept` → `web-hosting-concept` → `dns-record-types` → `guide-buy-domain` → `guide-connect-vercel-render` → `samesite-https-concept` → `guide-post-domain-update`
- **Chapter 02 (`search-optimization`, 11~17)**: `seo-aeo-geo-concept` → `guide-seo-meta-crawl` → `aeo-jsonld-guide` → `geo-crawlers-llmstxt-guide` → `guide-google-naver-index` → `ops-analytics-concept-guide`
- **Chapter 03 (`ai-integration`, 18~23)**: `ai-api-proxy-concept` → `guide-openai-gemini-setup` → `guide-structured-output` → `guide-sse-and-rag` → `guide-ai-cost-safety`
- **Chapter 04 (`monetization`, 24~30)**: `monetization-concept` → `guide-adsense-setup` → `guide-spa-ads-cls` → `korean-payment-hub-concept` → `guide-payment-confirm` → `guide-payment-webhook`

---

## 구현 모듈 (`lectures/11/scripts/`)

- `chapters.py`: `WEEK = 11`, `SUBTITLE`, 4개 챕터 표지
- `ch01_domain.py`: 화면 03~10 (8장)
- `ch02_search.py`: 화면 12~17 (6장)
- `ch03_ai.py`: 화면 19~23 (5장)
- `ch04_monetization.py`: 화면 25~30 (6장)
- `lesson.py`: 4개 챕터 표지와 본문 25장 조합 (`len(SLIDES) == 29`, 표지 포함 30장)
- `packages/web-deck/tests/validate.cjs`: 11주차 기대 장수 `30` 반영 완료
