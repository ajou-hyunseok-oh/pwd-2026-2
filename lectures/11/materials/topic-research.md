# 11주차 강의 주제 조사 요약 (2026년 11월 기준)

작성일: 2026-11-26  
목적: 11주차 4개 챕터별 상세 조사 문서(`ch01`~`ch04`)의 핵심 서비스·기술 선정 기준과 기존 1~10주차 선행 범위를 한눈에 대조하는 인덱스 문서입니다.

- [Chapter 01 · 도메인 구입과 실서비스 연결](ch01-domain-connection.md)
- [Chapter 02 · 검색 최적화(SEO·AEO·GEO)와 운영 지표 분석](ch02-search-and-analytics.md)
- [Chapter 03 · AI 모델(OpenAI·Gemini) 서비스 연동](ch03-ai-service-integration.md)
- [Chapter 04 · 웹 서비스 수익화: 구글 웹광고와 간편 결제](ch04-monetization-ads-payments.md)

---

## 1. 기존 회차(02·07~10주차) 대비 11주차 확장 범위

| 기존 회차 | 이미 다룬 내용 | 11주차에서 확장하는 내용 |
| --- | --- | --- |
| **02주차** | 시맨틱 HTML, 크롤링→인덱싱→검색, SEO/AEO/GEO 1줄 정의, CSR/SSR/SSG, Core Web Vitals, DNS 기초 | **2장**: 메타태그/OG/`canonical`, `robots.txt`·`sitemap.xml`·IndexNow, React CSR 한계 대응, `Schema.org` JSON-LD, `llms.txt`·AI 크롤러 분리, Search Console·네이버 서치어드바이저·GA4·Clarity |
| **07주차** | PostgreSQL · Supabase · 벡터 유사도 검색 개요 | **3장**: Supabase `pgvector` HNSW + 하이브리드 검색 기반 RAG 구현 |
| **08주차** | Vercel · Render · Supabase 기본 배포, 환경변수, `CLIENT_URL` · `VITE_API_BASE_URL` · `Redirect URLs` | **1장**: 도메인 구입(Cloudflare · Porkbun · Namecheap · 가비아), DNS(`A`/`AAAA`/`CNAME`/`TXT`), Cloudflare DNS-only, HTTPS, Same-Site(`Lax`) 쿠키·CORS·OAuth 일괄 갱신 |
| **09~10주차** | AI 코딩 에이전트, 모델 비교, 웹 보안(CORS/쿠키/비밀키/간접 프롬프트 인젝션) | **3장**: 서비스 백엔드 AI API(`openai`, `@google/genai`, Vercel AI SDK `ai`) 연동 · Structured Outputs · SSE · 캐싱 · Rate Limit / **4장**: 서버 금액 검증·Raw Body 웹훅·멱등성 |

---

## 2. 2026년 11월 기준 챕터별 대표 대중화 서비스·기술 맵

| 챕터 | 가장 대중화된 서비스 · 플랫폼 · 도구 (2026년 11월 기준) |
| --- | --- |
| **01 · 도메인 연결** | **Cloudflare Registrar** / **Porkbun** / **Namecheap** / **가비아(Gabia)** · **Cloudflare DNS** · **Vercel Domains** · **Render Custom Domains** · **Let's Encrypt TLS** · **Same-Site 쿠키** |
| **02 · 검색·지표 분석** | **Google Search Console** · **네이버 서치어드바이저(IndexNow)** · **Schema.org JSON-LD** · **`robots.txt` 학습/검색 봇 분리(`GPTBot` vs `OAI-SearchBot` · `PerplexityBot`)** · **`llms.txt`** · **GA4** · **Vercel Analytics/Speed Insights** · **Microsoft Clarity** · **PostHog / Plausible** |
| **03 · AI 서비스 연동** | **OpenAI Responses API (`openai`)** · **Google Gemini API (`@google/genai`)** · **Anthropic Messages API** · **Vercel AI SDK (`ai`: `generateText`, `streamText`, `Output.object`)** · **SSE 스트리밍** · **Supabase `pgvector` RAG** · **프롬프트 캐싱** |
| **04 · 수익화(광고·결제)** | **Google AdSense (`ads.txt`, CPM 중심, CLS 방어)** · **Kakao AdFit** · **토스페이먼츠 결제위젯 v2** · **포트원 V2 (`@portone/browser-sdk`, `@portone/server-sdk`)** · **Stripe / MoR(Paddle · Polar · Lemon Squeezy)** · **서버 승인 & Raw Body 웹훅 서명·멱등성** |
