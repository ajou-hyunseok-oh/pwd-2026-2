# Chapter 02 자료 수집·정리: 검색 최적화(SEO · AEO · GEO)와 운영 지표 분석

조사 기준일: **2026년 11월**  
핵심 방향: 2026년 현재 AI 검색(Google AI Overviews · ChatGPT Search · Perplexity)과 한국 네이버 검색이 공존하는 환경에서, SEO·AEO·GEO를 개선하는 실전 작업과 대중적인 웹 지표 분석 스택을 정리한다.

---

## 1. 챕터 강의 목표

- **SEO · AEO · GEO**가 무엇이며 2026년 웹 서비스 유입 환경에서 왜 중요한지 2주차 내용을 바탕으로 상기한다.
- React 기반 웹 서비스에서 SEO·AEO·GEO를 개선하기 위해 **코드·파일·데이터 수준에서 해야 하는 작업**을 구체적으로 익힌다.
- 서비스 운영 단계에서 **검색엔진 도구(Google Search Console · 네이버 서치어드바이저)**와 **사용자 행동·성능 분석 도구(GA4 · Vercel Analytics/Speed Insights · Microsoft Clarity · PostHog)**로 지표를 읽고 개선하는 방법을 이해한다.

---

## 2. 선행 회차 연결

- **2주차**: 시맨틱 HTML(`header`, `nav`, `main`, `article`, `footer`), 크롤링→인덱싱→순위 결정, SEO/AEO/GEO 1줄 정의, CSR/SSR/SSG 및 Core Web Vitals(LCP · INP · CLS)
- **11주차 1장**: 확정된 커스텀 도메인(`https://example.com`) 및 DNS `TXT` 소유권 인증

---

## 3. 2026년 현재 대중화된 서비스·기술 조사 결과

### 3-1. SEO · AEO · GEO의 개념 상기와 왜 중요한가

| 구분 | 대상 시스템 | 핵심 목표 | 2026년 현재 중요성 |
| --- | --- | --- | --- |
| **SEO** (Search Engine Optimization) | 전통 검색엔진 (Google · Naver) | 크롤링·색인 후 검색 결과(SERP) 상위 노출 및 클릭 유입 | 도메인을 열어도 색인·메타데이터가 없으면 자연 유입(Organic Traffic)이 발생하지 않음 |
| **AEO** (Answer Engine Optimization) | 리치 스니펫 · 지식 패널 · 직답 엔진 | 질문에 바로 답할 수 있는 **정확한 엔티티·사실 데이터** 제공 | 사용자가 링크를 누르기 전 검색 화면에서 영업시간·위치·가격 등 정답을 바로 확인 |
| **GEO** (Generative Engine Optimization) | 생성형 AI 검색 (AI Overviews · ChatGPT Search · Perplexity · Claude) | AI가 생성하는 요약 답변의 **근거 출처로 인용·링크**되도록 최적화 | 한국 시장에서도 **ChatGPT/Perplexity로 탐색 → 네이버/웹사이트에서 최종 검증**하는 교차 검색(Cross-User) 패턴이 보편화 |

### 3-2. SEO 개선 작업 (메타데이터 · 크롤링 · React SPA 대응)
1. **문서 메타데이터와 링크 공유 미리보기**:
   - 페이지별 고유 `<title>` · `<meta name="description">`, 중복 URL 통합 `<link rel="canonical" href="...">`
   - 카카오톡·슬랙·SNS 공유 카드용 **Open Graph**(`og:title`, `og:description`, `og:image`, `og:url`)
2. **`robots.txt` · `sitemap.xml` · `IndexNow`**:
   - `robots.txt`: 크롤러 접근 허용/차단 경로 지정
   - `sitemap.xml`: 검색엔진이 동적/상세 페이지 URL을 빠짐없이 발견하도록 목록 제공
   - **IndexNow**: 네이버 서치어드바이저 · Bing 등이 지원하며, 새 페이지 생성·수정 시 검색 로봇에 즉시 알림(ChatGPT Search 등 Bing 색인 연계에도 간접 기여)
3. **React CSR SPA의 검색 한계와 개선**:
   - CSR 앱은 초기 HTML이 비어 있어 Googlebot 렌더링 대기열(Deferred Rendering) 지연 및 일부 크롤러/SNS 스크래퍼 미인식 문제 발생
   - `onClick` 이동 대신 표준 `<a href="...">` 링크 유지
   - 검색 유입이 중요한 공개 페이지는 **SSR/SSG(예: Next.js)** 또는 **사전 렌더링(Prerendering)** 적용

### 3-3. AEO 개선 작업: `Schema.org` JSON-LD 구조화 데이터
- Google Search Central 공식 권장 형식은 HTML과 분리되는 **JSON-LD**(`<script type="application/ld+json">`).
- **FoodMap 예시 (`@type: "Restaurant"`)**:
  - 일반 `LocalBusiness`보다 구체적인 `Restaurant` 타입 사용
  - 필수/핵심 속성: `name`, `address`(`PostalAddress`), `geo`(`GeoCoordinates` 위·경도), `servesCuisine`, `priceRange`, `openingHoursSpecification`, `menu`
  - **일관성 원칙**: JSON-LD의 값은 화면에 실제로 보이는 텍스트와 반드시 일치해야 하며, **Google Rich Results Test** / **Schema Markup Validator**로 배포 전 검증.

### 3-4. GEO 개선 작업: AI 크롤러 분리 제어와 `llms.txt`
1. **2026년 핵심 변화 — AI 크롤러의 역할 분화 (`robots.txt` 선택적 제어)**:
   - **학습용 크롤러**: `GPTBot`(OpenAI), `Google-Extended`(Google Gemini 학습), `ClaudeBot`(Anthropic)
   - **실시간 검색·인용용 크롤러**: `OAI-SearchBot`(ChatGPT Search), `PerplexityBot`(Perplexity), `ChatGPT-User`
   - **실무 표준 전략**: 무단 AI 학습을 막고 싶더라도 `User-agent: *`로 일괄 차단하면 AI 검색 출처 링크에서 완전히 배제되므로, **학습용(`GPTBot`)은 차단하고 검색·인용용(`OAI-SearchBot`, `PerplexityBot`)은 허용**하는 분리 설정이 대중화됨.
2. **`llms.txt` 규격(`llmstxt.org`)과 사실 구분**:
   - 루트 `/llms.txt`에 Markdown으로 사이트 요약(`> Summary`)과 핵심 페이지/문서 링크를 정리해 HTML DOM 잡음 없이 AI 에이전트에게 전달.
   - **Google Search 공식 입장**: Google 검색은 순위 결정이나 AI Overviews 노출에 `llms.txt`를 **신호로 사용하지 않음** (개발자 문서·SaaS·AI 에이전트 친화 보조 수단으로 활용하고, 검색 최적화 본질은 HTML·구조화 데이터·근거 있는 원문에 둠).

### 3-5. 구글 · 네이버 사이트 색인 등록 절차
1. **Google Search Console (GSC) 등록 흐름**:
   - **도메인 속성 등록**: 1장에서 배운 DNS `TXT` 레코드(`google-site-verification=...`)를 등록기관/Cloudflare DNS에 추가해 `http`/`https`와 모든 서브도메인 소유권을 일괄 인증.
   - **사이트맵 제출**: `Sitemaps` 메뉴에 `https://example.com/sitemap.xml` 등록.
   - **URL 검사 및 색인 요청**: 핵심 페이지 URL을 입력해 Googlebot이 실제로 렌더링한 HTML·JSON-LD를 확인하고 **색인 생성 요청** 실행.
2. **네이버 서치어드바이저 (Naver Search Advisor) 등록 흐름**:
   - **사이트 등록 및 소유권 확인**: HTML 메타태그(`<meta name="naver-site-verification" ...>`) 또는 루트 HTML 파일 배치로 인증.
   - **수집 설정**: `robots.txt` 유효성 검증 + `sitemap.xml` 제출 + 필요 시 **웹페이지 수집 요청** 및 **IndexNow** 키 연동으로 변경 페이지 즉시 통보.

### 3-6. 운영을 위한 지표 분석 (2026년 대중적 도구 스택)

#### A. 검색 유입 · 색인 상태 관리 (웹마스터 지표)
- **Google Search Console (GSC)**: **노출수 · 클릭수 · CTR · 평균 순위**, 색인 생성 보고서, Core Web Vitals 추적으로 검색 유입 병목 진단.
- **네이버 서치어드바이저**: 네이버 검색 수집 현황·웹페이지 진단 리포트 병행 점검.

#### B. 서비스 내 사용자 행동 · 성능 분석 도구 비교 (2026년 기준)
| 도구 | 핵심 강점 | React SPA 적용 특성 | 2026년 실무 쓰임새 |
| --- | --- | --- | --- |
| **Google Analytics 4 (GA4)** | 무료 산업 표준, Google Ads·유입 채널 귀속 | `useLocation` 기반 가상 `page_view` 훅 필요, 스크립트 크기·동의 배너(Consent Mode v2) 필요 | 마케팅/광고 유입 성과 및 표준 웹 지표 |
| **Vercel Analytics & Speed Insights** | 무설정(쿠키리스), 실사용자 **Core Web Vitals(LCP/INP/CLS)** 측정 | Vercel 배포 React/Next.js 앱에 즉시 연동 | 공개 사이트 기본 방문자 수 + 실제 렌더링 성능 감시 |
| **Microsoft Clarity** | **완전 무료** 히트맵 · 세션 리플레이 · 데드클릭 탐지 | 경량 스크립트, SPA 라우팅 자동 감지 | 사용자가 UI 어디서 막히고 이탈하는지 시각적으로 관찰 |
| **PostHog** / **Plausible** | PostHog: 이벤트·퍼널·피처플래그·A/B테스트 / Plausible: 쿠키리스 초경량 트래픽 | 공식 React SDK / 간단 스크립트 | 로그인 후 SaaS 제품 행동 분석(PostHog) / 배너 없는 깔끔한 트래픽 측정(Plausible) |

- **개인정보 보호와 동의 (PIPA · GDPR)**: 한국 개인정보보호법(PIPA) 및 GDPR 적용 시 추적 쿠키(GA4 등) 사용 전 **명시적 사전 동의(Opt-in)** · **Google Consent Mode v2**(`analytics_storage` 기본 `denied`) · 한국어 개인정보 처리방침(국외 이전 고지 포함) 준수 필요.

---

## 4. 슬라이드 제작용 자료 수집 체크리스트

- [ ] SEO / AEO / GEO 비교표 및 검색 화면 유형(일반 SERP · 리치 결과 · AI 인용 답변) 도식
- [ ] `robots.txt` AI 크롤러 분리 설정(`GPTBot` vs `OAI-SearchBot` / `PerplexityBot`) 및 `llms.txt` 코드 예시
- [ ] FoodMap `Restaurant` JSON-LD 코드 예시 + 화면 일치 검증 포인트
- [ ] Google Search Console + 네이버 서치어드바이저 지표 해석표(노출·클릭·CTR·순위·URL 검사)
- [ ] 2026년 웹 분석 스택 비교표(GA4 · Vercel Analytics/Speed Insights · Microsoft Clarity · PostHog) + React SPA `usePageTracking` 발췌 코드

---

## 5. 참고 출처

- Google Search Central (JavaScript SEO, JSON-LD, Search Console): https://developers.google.com/search
- Naver Search Advisor: https://searchadvisor.naver.com/
- Schema.org `Restaurant`: https://schema.org/Restaurant
- `llms.txt` Specification: https://llmstxt.org/
- Google Consent Mode v2: https://developers.google.com/tag-platform/security/concepts/consent-mode
- Vercel Analytics / Microsoft Clarity / PostHog 공식 문서
