# Chapter 04 자료 수집·정리: 웹 서비스 수익화 (구글 웹광고 · 간편/카드 결제)

조사 기준일: **2026년 11월**  
**강의 반영 방향 (2026-11-30 개정)**: 슬라이드는 입문 수준으로 수익화의 필요성·광고와 결제의 구조·도입할 서비스와 시작 단계를 다룬다. 아래 3장의 구현 세부(코드·API·수수료 수치)는 조사 기록이며 슬라이드 본문에 두지 않는다. 현재 슬라이드 구성은 [설계서의 Chapter 04 개정 설계](slide-design.md#chapter-04-개정-설계)를 따른다.  
조사 당시 핵심 방향: 2026년 현재 웹 서비스에 광고(Google AdSense · Kakao AdFit)를 붙여 트래픽으로 수익을 내는 방법과, **카카오페이 · 네이버페이 · 신용카드**(및 글로벌 결제)를 **토스페이먼츠 결제위젯 / 포트원 V2** 같은 통합 모듈로 간편하게 연결하고 서버에서 안전하게 검증하는 실무 기준을 정리한다.

---

## 1. 챕터 강의 목표

2026-11-30 개정 기준(입문 수준):

- 서비스 운영 비용이 이용자와 함께 늘어나는 구조와 수익화의 필요성을 설명한다.
- 광고(광고주가 비용을 냄)와 결제(사용자가 비용을 냄)의 차이, 광고 네트워크·노출과 클릭, PG의 역할을 설명한다.
- 광고 게재 정책(무효 트래픽·레이아웃 이동)과 결제 금액을 서버에서 확인해야 하는 이유를 인식한다.
- Google AdSense·Kakao AdFit·토스페이먼츠·포트원·Stripe·Paddle의 공식 시작 문서에서 자기 프로젝트의 첫 단계를 찾는다.

조사 당시 목표(구현 세부 포함)는 아래 3장의 조사 기록으로 보존한다.

---

## 2. 선행 회차 연결

- **2주차**: Core Web Vitals의 **CLS(Cumulative Layout Shift)** 개념
- **8주차**: DB 트랜잭션(전부 반영/취소) 및 중복 요청(Idempotency) 처리 원리
- **10주차**: 서버 비밀키 격리, 클라이언트 요청 변조(프록시/파라미터 조작) 방어
- **11주차 1~2장**: 커스텀 루트 도메인(`ads.txt` 및 웹훅 HTTPS URL 전제) · GA4 방문 분석. 동의 배너와 개인정보 처리방침은 1·2장 본문에서 다루지 않으므로 4장에서는 준비할 페이지로만 언급
- **11주차 3장**: AI API 사용량과 비용 → 4장 도입의 운영 비용

---

## 3. 2026년 현재 대중화된 서비스·기술 조사 결과

### 3-1. 웹 서비스 수익화 모델 비교 (2026년 기준)
| 수익 모델 | 대표 서비스 | 정산/과금 구조 | 적합한 서비스 단계 |
| --- | --- | --- | --- |
| **웹 디스플레이 광고** | **Google AdSense** (글로벌) · **Kakao AdFit** (국내) | AdSense는 **노출 기반(CPM) 중심**(구형 순수 CPC에서 전환, 지급 기준 `$100`) / AdFit은 CPC+CPM(지급 기준 `5만 원`) | 무료 사용자·콘텐츠·검색 유입 트래픽이 충분히 큰 서비스 |
| **국내 통합 결제(PG/허브)** | **토스페이먼츠 결제위젯 v2** · **포트원 V2** | 건당 수수료 (신용카드·간편결제 약 **3.4%** 부가세 별도, 영세·중소 우대 별도; 계좌이체 `2.0%`, 가상계좌 `400원`) | 유료 이용권 · 예약 · 디지털/실물 판매 국내 웹 서비스 |
| **글로벌 결제 / MoR** | **Stripe** (PSP) · **Paddle / Polar / Lemon Squeezy** (MoR) | Stripe(`~2.9% + $0.30`, 세무는 개발자 책임) / **MoR(`~5% + $0.50`, Polar 볼륨 구간 최저 `3.4% + $0.30`)** | 글로벌 SaaS·디지털 상품 판매 (MoR은 글로벌 VAT/세무·환불 법적 책임을 대행해 인디/개발자 채택 급증) |

### 3-2. 구글 웹광고(Google AdSense) 연결과 React SPA 운영 주의사항
1. **승인 심사 전제 조건**:
   - 소유 **커스텀 도메인**(`*.vercel.app` 등 무료 공용 서브도메인 제한), 충분한 고유 콘텐츠(빈 페이지·로그인·에러 화면에 광고 배치 금지), 명확한 내비게이션, **개인정보 처리방침 · 이용약관** 필수.
2. **`ads.txt` 배치 (IAB Tech Lab 공인 판매자 표준)**:
   - 도메인 스푸핑 방지 위해 루트(`https://yourdomain.com/ads.txt`)에 게시자 ID 선언:
     `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0`
   - **React/Vite 실무 주의**: `public/ads.txt`에 저장하고, Vercel `vercel.json`의 SPA fallback(`rewrite`)이 `/ads.txt`를 `index.html`로 가로채지 않고 정적 텍스트로 응답하는지 반드시 확인. (Kakao AdFit 병행 시 같은 `ads.txt`에 줄 단위로 함께 기재)
3. **React SPA 광고 삽입과 CLS(레이아웃 이동) 방어**:
   - Auto Ads(자동 광고)는 SPA 라우트 전환을 놓치거나 상단 앵커/비네트 광고가 본문을 밀어 **CLS를 크게 악화**시킬 수 있음.
   - **권장 패턴**: 수동 광고 단위 컴포넌트를 만들고, **광고 슬롯 컨테이너에 `minHeight`를 미리 예약**해 광고 로드 시 레이아웃이 출렁이지 않게 방어. 라우트 전환 시 `useEffect`에서 `(window.adsbygoogle = window.adsbygoogle || []).push({})` 안전 호출.
4. **무효 트래픽(IVT) 및 계정 정지 예방**:
   - 개발자 본인이 테스트 중 자기 광고를 클릭하거나 클릭 유도 UI 금지. 로컬/개발/관리자 화면에서는 광고 스크립트 비활성화.

### 3-3. 카카오페이 · 네이버페이 · 신용카드 간편 연결 (토스페이먼츠 · 포트원 V2)
- **개별 연동 대신 통합 모듈을 쓰는 이유**:
  - 카드사·카카오페이·네이버페이를 각각 계약·API 구현할 필요 없이, **단일 SDK 연동만으로 여러 결제수단을 한 번에 연결** 가능.
- **2026년 국내 대표 2가지 접근**:
  1. **토스페이먼츠 결제위젯 v2 (PG 직접 통합 UI)**:
     - 1회 연동으로 신용카드·가상계좌·**카카오페이·네이버페이·토스페이·애플페이**(국내 현대카드 · Safari/iOS 한정)를 위젯으로 제공.
     - 코드 수정 없이 토스페이먼츠 어드민에서 결제수단 추가/정렬 관리 가능.
     - 키 구분: 프론트용 **`clientKey` (`gck_`/`ck_`)** vs 서버 전용 **`secretKey` (`gsk_`/`sk_`)**.
  2. **포트원 V2 (PortOne V2 — 다중 PG 미들웨어 허브)**:
     - `@portone/browser-sdk/v2` (`PortOne.requestPayment`) + `@portone/server-sdk` 단일 코드로 토스페이먼츠·KG이니시스·NHN KCP·카카오페이·네이버페이 등 **채널 키(`channelKey`)**만 바꿔 연결·분산 가능.
     - 소규모 초기 구간 무료 플랜 지원(실제 PG 결제 수수료는 계약된 PG사 기준).
- **테스트 환경 vs 실서비스 전환(PG 가맹점 심사)**:
  - **개발/실습**: 사업자등록 전에도 개발자센터 가입 즉시 **테스트 키(`test_gck_`/`test_sk_` 등)** 로 결제 요청 → 인증 → 승인 → 취소 전 과정을 실제 과금 없이 테스트 가능.
  - **실서비스(Live) 전환**: 가맹점 신청 + 사업자등록증·통신판매업신고증 제출 + **약 3~7영업일 PG 심사** (사이트 완성도, 하단 상호·대표자·사업자번호·통신판매업번호·연락처·약관/처리방침·환불 안내 필수) → 결제수단별 심사 후 `live_` 키 교체.

### 3-4. 결제 연동의 절대 보안 원칙: 서버 검증 · 웹훅 · 멱등성
- **클라이언트 `successUrl`을 절대 신뢰하지 말 것**:
  - 결제 인증 후 리다이렉트되는 `successUrl`(`?paymentKey=...&orderId=...&amount=...`)은 **완료 화면 표시(UI)** 용도일 뿐, URL 파라미터 조작이나 결제 직후 브라우저 이탈 위험 때문에 **서버 검증 없이 DB 주문을 완료 처리하면 치명적 보안 결함**.
- **표준 4단계 안전 결제 흐름**:
  1. **주문 생성(서버)**: DB에 주문 행(`PENDING`, 확정 금액) 생성 후 `orderId` 발급.
  2. **결제 인증(프론트 SDK)**: 토스페이먼츠 결제위젯 또는 `PortOne.requestPayment` 호출.
  3. **서버 금액 대조 및 최종 승인(백엔드)**:
     - 토스페이먼츠: 리다이렉트 후 **10분 이내** `POST https://api.tosspayments.com/v1/payments/confirm` (`Authorization: Basic base64(secretKey + ':')`) 호출 전, 반드시 DB 주문 금액과 `amount` 대조! (환불 시 `POST /v1/payments/{paymentKey}/cancel`)
     - 포트원 V2: `GET https://api.portone.io/payments/{paymentId}` (`Authorization: PortOne ...`) 단건 조회로 `PAID` 상태와 `amount.total` 확인.
     - Stripe: `success_url`에 `{CHECKOUT_SESSION_ID}` 표시, 실제 주문 확정은 웹훅(`checkout.session.completed`)에서 처리.
  4. **웹훅(Webhook) 서명 검증 & 멱등성**:
     - 가상계좌 입금·모바일 이탈 후 비동기 확정·정기결제 갱신 수신에 필수.
     - **Raw Body 보존 필수**: 전역 `express.json()` 이전에 `express.raw` / `bodyParser.text`로 원문 수신 후 서명 검증(`tosspayments-webhook-signature`, 포트원 Standard Webhooks `PortOne.Webhook.verify` 헤더 `webhook-signature`/`webhook-timestamp`/`webhook-id` · 웹훅 IP `52.78.5.241`, Stripe `stripe.webhooks.constructEvent`).
     - 동일 이벤트 재전송(토스 최대 7회 재시도 등)에 대비해 DB에 `event.id`/`paymentId` 처리 이력을 남겨 **중복 지급·중복 완료를 막는 멱등성**을 보장하고 빠르게 `HTTP 200` 응답.

---

## 4. 슬라이드 제작용 자료 수집 체크리스트

조사 당시의 제작 계획. 2026-11-30 개정으로 코드 예시와 수수료 비교표는 슬라이드에서 제외했다.

- [ ] 2026년 웹 수익화 3대 모델 비교표 (AdSense/AdFit vs 토스/포트원 vs Stripe/MoR)
- [ ] `public/ads.txt` 예시 + React SPA 광고 슬롯 `minHeight` CLS 방어 코드
- [ ] 토스페이먼츠 결제위젯 v2 vs 포트원 V2(`channelKey`) vs Stripe 선택 기준표 & PG 심사 체크리스트
- [ ] 결제 보안 시퀀스 다이어그램 (주문 생성 → SDK 인증 → 서버 금액 대조 & `/confirm` · 웹훅 서명 검증 → DB 트랜잭션 확정)
- [ ] Express 결제 승인(`/v1/payments/confirm`) & Raw Body 웹훅 서명 검증·멱등성 발췌 코드 (`test_` 키 기준)

---

## 5. 공식 문서 확인 기록 (2026-11-30)

- 토스페이먼츠: 이메일로 개발자센터 가입. 신청 전에는 체험 상점의 일부 테스트 키와 문서용 테스트 키만 확인 가능하며, 주문서형(결제위젯)·결제창형 연동 키는 전자결제 신청 이후 확인. 가상계좌는 계약 후 발급되는 테스트 키로만 시험 가능. https://docs.tosspayments.com/reference/using-api/api-keys
- 토스페이먼츠: 결제 요청 후 10분 안에 승인 API를 호출해야 하며, 지나면 결제 데이터가 유실되어 승인 불가. https://docs.tosspayments.com/guides/v2/payment-widget/integration
- 토스페이먼츠: 모든 웹훅 이벤트에 `tosspayments-webhook-signature` 서명 헤더가 있음. 결제 웹훅은 서명 검증 후에도 결제 조회 API로 금액·상태를 다시 확인. 10초 안에 200 응답, 실패 시 최대 7회(최초 전송 후 3일 19시간) 재전송. https://docs.tosspayments.com/guides/v2/webhook · https://docs.tosspayments.com/reference/using-api/webhook-events
- 포트원 V2: 브라우저 SDK `requestPayment`로 결제 후 서버에서 결제 조회 API로 검증("결제 검증 필수"). https://developers.portone.io/opi/ko/integration/start/v2/checkout?v=v2
- Google AdSense: ads.txt는 필수가 아닌 강력 권장 항목. 신청 자격 요건의 연령 기준은 한국어(만 19세)와 영어(18세) 페이지가 다르므로 슬라이드에 두지 않음. https://support.google.com/adsense/answer/9724?hl=ko · https://support.google.com/adsense/answer/12171612?hl=ko
- Kakao AdFit: 서비스 이용에는 회사의 사전 승인 또는 초대가 필요. https://adfit.kakao.com/ · https://kakaobusiness.gitbook.io/main/partner/adfit
- Stripe: 가입 지원 국가 목록에 한국 없음. https://stripe.com/global
- Paddle: 판매의 법적 주체(merchant of record)로 세금 징수·환불·지불 거절을 처리. https://developer.paddle.com/get-started/how-paddle-works
- 미확인: 3-1의 수수료·지급 기준 금액, PG 심사 기간. 강의 전 각 서비스의 요금·정산 안내에서 확인.

## 6. 참고 출처

- Google AdSense 고객센터 (`ads.txt`, Auto Ads, CLS, 프로그램 정책): https://support.google.com/adsense
- Toss Payments 개발자센터 (결제위젯 · `/v1/payments/confirm` · `/cancel` · 웹훅 · 테스트/심사): https://docs.tosspayments.com · https://docs.tosspayments.com/guides/payment-widget/integration · https://docs.tosspayments.com/guides/webhook/integration
- PortOne V2 개발자센터 (`@portone/browser-sdk`, `@portone/server-sdk`, Standard Webhooks): https://developers.portone.io
- Stripe Webhooks & Checkout Docs: https://docs.stripe.com/webhooks · https://docs.stripe.com/webhooks/signatures · https://docs.stripe.com/webhooks/best-practices
