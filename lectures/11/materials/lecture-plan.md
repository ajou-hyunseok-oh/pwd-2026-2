# 11주차 강의 준비안 (A안 · 2026년 11월 자료 조사 반영)

2026학년도 2학기 · 실전 웹서비스개발 · 11주차  
주제: **도메인 연결 · 검색최적화·분석 · AI 연동 · 수익화** (`Custom Domains · Search & Analytics · AI Integration · Monetization`)  
현재 덱 상태: **표지 1 + 챕터 표지 4 + 본문 33 = 총 38장** 작성 완료 ([slide-design.md](slide-design.md) · [slide-map.json](slide-map.json) · [topic-research.md](topic-research.md) 및 챕터별 상세 문서 참조)

---

## 챕터별 자료 수집 문서 및 2026년 대중화 기술 요약

1. **Chapter 01. 도메인 구입과 실서비스 연결** — [ch01-domain-connection.md](ch01-domain-connection.md)
   - **강의 목표**: 국내외 도메인 등록 서비스를 비교하고, DNS 레코드를 설정해 배포한 사이트의 HTTPS 접속을 확인한다. API 주소와 로그인 설정은 각 프로젝트의 배포 환경에 맞춰 갱신한다.
   - **핵심 항목**: 가비아·카페24·GoDaddy·Amazon Route 53·Google Cloud Domains·Azure App Service Domains, 도메인 끝자리의 등록 동향과 용도·등록 자격, DNS 레코드(`A`·`AAAA`·`CNAME`·`TXT`), HTTPS 접속과 검색용 대표 주소

2. **Chapter 02. 검색 노출과 방문 분석** — [ch02-search-and-analytics.md](ch02-search-and-analytics.md)
   - **강의 목표**: 배포한 FoodMap 상세 페이지가 검색에 나타나는 과정을 설명하고, 검색 결과의 노출·클릭과 방문 후 행동을 구분한다.
   - **핵심 항목**: 초기 HTML과 브라우저 화면 비교, 구글·네이버 수집 및 색인 상태 확인, 식당 정보 JSON-LD, AI 검색용·학습용 크롤러의 방문 규칙, Search Console·GA4 지표 분석

3. **Chapter 03. AI 모델 서비스 연동** — [ch03-ai-service-integration.md](ch03-ai-service-integration.md)
   - **강의 목표**: 자기 프로젝트에서 AI에 맡길 작업을 정하고 공식 문서에서 서버 언어에 맞는 첫 호출 예제를 찾는다. 입력과 결과를 정의하고, 외부 호출에 실패했을 때의 화면을 설계한다.
   - **핵심 항목**: 서버 경유 호출과 API 키, 모델 선택, SDK 시작 문서, 개발자 지시와 입력, 응답 스키마, 실패 처리, 사용량과 비용. 스트리밍과 RAG는 요구에 따른 선택 항목으로 소개한다.

4. **Chapter 04. 웹 서비스 수익화: Google AdSense와 온라인 결제** — [ch04-monetization-ads-payments.md](ch04-monetization-ads-payments.md)
   - **강의 목표**: 서비스 운영 비용과 수익화의 필요성을 이해하고, 광고와 결제의 기본 구조를 설명한다. 실제 도입 시 이용할 광고·결제 서비스와 시작 단계를 공식 문서에서 찾는다. 구현 코드는 각 서비스의 연동 가이드로 연결한다(2026-11-30 입문 수준으로 개정).
   - **핵심 항목**: 운영 비용과 수익화, 광고 네트워크·노출과 클릭, Google AdSense·Kakao AdFit 시작 단계와 `ads.txt`, 광고 게재 정책(무효 트래픽·레이아웃 이동), PG와 간편결제, 토스페이먼츠·포트원·Stripe·Paddle 시작 문서와 테스트 키, 결제 금액의 서버 확인과 웹훅, 내 프로젝트의 수익화 첫걸음
