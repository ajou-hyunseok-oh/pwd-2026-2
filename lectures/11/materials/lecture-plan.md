# 11주차 강의 준비안 (A안 · 2026년 11월 자료 조사 반영)

2026학년도 2학기 · 실전 웹서비스개발 · 11주차  
주제: **도메인 연결 · 검색최적화·분석 · AI 연동 · 수익화** (`Custom Domains · Search & Analytics · AI Integration · Monetization`)  
현재 덱 상태: **표지 1 + 챕터 표지 4 + 본문 25 = 총 30장** 작성 완료 ([slide-design.md](slide-design.md) · [slide-map.json](slide-map.json) · [topic-research.md](topic-research.md) 및 챕터별 상세 문서 참조)

---

## 챕터별 자료 수집 문서 및 2026년 대중화 기술 요약

1. **Chapter 01. 도메인 구입과 실서비스 연결** — [ch01-domain-connection.md](ch01-domain-connection.md)
   - **강의 목표**: 도메인을 구입해 DNS 레코드를 구성하고, 기존 Vercel(React)·Render(Express) 배포 사이트에 커스텀 도메인·HTTPS·Same-Site 쿠키·CORS·OAuth 설정을 연결한다.
   - **핵심 기술**: **Cloudflare Registrar** / **Porkbun** / **Namecheap** / **가비아(Gabia)**, **Cloudflare DNS(DNS-only)**, `A`/`AAAA`(Render 제거 필수)/`CNAME`/`TXT`, Let's Encrypt TLS, **Same-Site(`SameSite=Lax`) vs Cross-Origin**, `trust proxy` · `VITE_API_BASE_URL` 재빌드 · Supabase Redirect URLs

2. **Chapter 02. 검색 최적화(SEO·AEO·GEO)와 운영 지표 분석** — [ch02-search-and-analytics.md](ch02-search-and-analytics.md)
   - **강의 목표**: SEO·AEO·GEO의 의미와 중요성을 상기하고, 메타태그·JSON-LD·`llms.txt` 개선 방법과 검색·행동·성능 지표 분석 및 동의 체계를 익힌다.
   - **핵심 기술**: 메타태그/OG/`canonical`, `robots.txt` (**학습용 `GPTBot` vs 검색용 `OAI-SearchBot`/`PerplexityBot` 분리**), `sitemap.xml` · **IndexNow**, React CSR 한계 대응, `Schema.org` JSON-LD (`Restaurant`), `llms.txt`(Google 검색 순위 미반영 사실 구분), **Google Search Console** · **네이버 서치어드바이저**, **GA4** · **Vercel Analytics/Speed Insights** · **Microsoft Clarity** · **PostHog/Plausible**, PIPA/GDPR Consent Mode v2

3. **Chapter 03. AI 모델(OpenAI·Gemini) 서비스 연동** — [ch03-ai-service-integration.md](ch03-ai-service-integration.md)
   - **강의 목표**: OpenAI·Google Gemini 등의 AI 모델을 백엔드 서버를 거쳐 내 웹 서비스 기능으로 연동하고, 구조화 출력·스트리밍·RAG·비용/남용 통제를 구현한다.
   - **핵심 기술**: Express 서버 프록시 & 키 격리, **OpenAI Responses API(`openai` `client.responses.create`)**, **Google Gemini SDK(`@google/genai` `ai.models.generateContent`)**, **Vercel AI SDK(`ai`: `generateText`, `streamText`, `Output.object`)**, Structured Outputs(`zodResponseFormat`/`responseSchema`), SSE 스트리밍, **Supabase `pgvector` HNSW + 하이브리드 RAG**, 프롬프트 캐싱·`express-rate-limit`·출력 검증

4. **Chapter 04. 웹 서비스 수익화: 구글 웹광고와 간편 결제** — [ch04-monetization-ads-payments.md](ch04-monetization-ads-payments.md)
   - **강의 목표**: Google AdSense 기반 웹 광고 수익화(`ads.txt`, CLS 방어, IVT 정책)와, 토스페이먼츠·포트원 V2 등으로 카카오페이·네이버페이·신용카드 결제를 간편하게 연결하고 서버에서 안전하게 검증하는 구조를 익힌다.
   - **핵심 기술**: **Google AdSense**(노출 기반 CPM 중심, `public/ads.txt`, SPA 수동 슬롯 + `minHeight` CLS 방어, IVT 주의), **Kakao AdFit**, **토스페이먼츠 결제위젯 v2** · **포트원 V2(`@portone/browser-sdk`, `@portone/server-sdk`, `channelKey`)** (카드·카카오페이·네이버페이·애플페이 통합, 테스트 키 vs PG 심사), **Stripe / MoR(Paddle · Polar · Lemon Squeezy)**, `successUrl` 신뢰 금지·서버 금액 대조 `/confirm` · Raw Body 웹훅 서명 검증·멱등성
