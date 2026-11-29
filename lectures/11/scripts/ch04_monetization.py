"""Chapter 04: Monetization via Google AdSense and Korean/global payment integration."""

from dsl import (
    P,
    code_block,
    concept,
    concepts_block,
    msg,
    note_block,
    seq_block,
    slide,
    steps_block,
    table_block,
)

SLIDES = [
    slide(
        'monetization-concept',
        P('웹 서비스 수익화 모델과 실서비스 요건', 'Web Service Monetization Models and Basics'),
        P('내 서비스의 트래픽과 가치에 맞춰 광고 · 간편결제 · MoR을 선택하는 기준', 'Choosing between ads, domestic payments, and global MoR platforms'),
        'single',
        [
            [
                concepts_block(
                    concept(
                        P('수익화 모델의 2대 축 - 방문자 트래픽을 파는 광고형 vs 기능·상품을 파는 결제형',
                          'Two core models - selling traffic via ads vs. selling features or goods via payments'),
                        P('정보·콘텐츠·검색 유입이 많은 무료 서비스는 광고형, AI 기능·예약·구독은 결제형이 적합',
                          'High-traffic free content fits ads; AI features, bookings, and SaaS fit direct payments'),
                    ),
                    concept(
                        P('공통 필수 법적 기반 - 이용약관 · 개인정보 처리방침 · (결제 시) 환불·사업자 고지',
                          'Shared legal prerequisites - terms, privacy policy, and refund/business info'),
                        P('광고 심사와 PG 가맹점 심사 모두 실제 동작하는 페이지와 법적 고지 문서를 필수 확인',
                          'Both ad approval and PG onboarding require live content and clear legal pages'),
                    ),
                ),
                table_block(
                    [P('수익 모델', 'Model'), P('대표 서비스 (2026)', 'Mainstream Services'), P('정산 · 수수료 구조', 'Revenue / Fee Model'), P('추천 적용 단계', 'Best Fit')],
                    [
                        [P('웹 광고', 'Web Ads'), P('Google AdSense · Kakao AdFit', 'Google AdSense · Kakao AdFit'),
                         P('노출(CPM)·클릭 기반 · $100/5만 원 지급', 'CPM/CPC payouts ($100 / 50k KRW min)'), P('무료 콘텐츠 · 검색 유입형', 'Free content & search traffic')],
                        [P('국내 결제', 'KR Payments'), P('토스페이먼츠 · 포트원 V2', 'Toss Payments · PortOne V2'),
                         P('카드·간편결제 약 3.4% (영세 우대 별도)', '~3.4% card/easy-pay (VAT excl.)'), P('국내 유료 기능 · 커머스', 'Korean SaaS & commerce')],
                        [P('글로벌 / MoR', 'Global / MoR'), P('Stripe · Paddle · Polar', 'Stripe · Paddle · Polar'),
                         P('Stripe ~2.9%+$0.30 / MoR ~5%+$0.50', 'Stripe ~2.9%+$0.30 / MoR ~5%+$0.50'), P('해외 SaaS (MoR은 VAT 세무 대행)', 'Global SaaS (MoR handles VAT)')],
                    ],
                ),
            ]
        ],
        sources=['https://support.google.com/adsense', 'https://docs.tosspayments.com', 'https://developers.portone.io'],
    ),
    slide(
        'guide-adsense-setup',
        P('따라하기: 구글 웹광고(AdSense) 신청과 ads.txt', 'Guide: Google AdSense Approval and ads.txt Setup'),
        P('사이트 심사 통과부터 루트 ads.txt 배치와 광고 스크립트 연결까지', 'From approval checks to hosting root ads.txt and loading AdSense'),
        'code',
        [
            [
                steps_block(
                    (P('승인 요건 정비 (도메인 · 콘텐츠 · 약관)', 'Prepare domain, content, and policies'),
                     P('소유 커스텀 도메인 연결 · 고유 콘텐츠 확보 · 빈 화면/로그인 페이지 광고 제외',
                       'Use a custom domain, original content, and clear Privacy/Terms pages')),
                    (P('public/ads.txt 파일 배치', 'Host public/ads.txt at domain root'),
                     P('IAB 공인 판매자 표준 파일로 https://example.com/ads.txt 응답 확인',
                       'Verify https://example.com/ads.txt returns plain text, not index.html')),
                    (P('index.html에 AdSense 스크립트 추가', 'Add AdSense script to index.html'),
                     P('계정 승인 후 자동 광고 또는 수동 광고 단위 ID 발급 및 배치',
                       'After approval, enable manual units (recommended for React SPAs)')),
                ),
                note_block(P('국내 한국어 콘텐츠는 Kakao AdFit 병행 가능 — 사용하는 모든 네트워크 줄을 같은 ads.txt에 추가',
                             'Korean sites can pair Kakao AdFit — stack all network lines in the same ads.txt')),
            ],
            [
                code_block(
                    P('public/ads.txt · 공인 판매자 선언 (IAB Tech Lab 표준)', 'public/ads.txt · authorized digital seller declaration'),
                    'google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0',
                    'text',
                    64,
                ),
                code_block(
                    P('index.html <head> · Google AdSense 전역 스크립트', 'index.html <head> · Google AdSense loader script'),
                    '<script\n  async\n  src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-0000000000000000"\n  crossorigin="anonymous"\n></script>',
                    'html',
                    64,
                ),
            ],
        ],
        sources=['https://support.google.com/adsense'],
    ),
    slide(
        'guide-spa-ads-cls',
        P('따라하기: React SPA 광고 배치와 CLS · 정책 수칙', 'Guide: React SPA Ad Slots, CLS, and Policies'),
        P('광고 로딩으로 화면이 밀리는 현상(CLS)을 막고 계정 정지를 피하는 방법', 'Preventing layout shifts (CLS) and avoiding AdSense policy bans'),
        'code',
        [
            [
                concepts_block(
                    concept(
                        P('CLS (누적 레이아웃 이동) 방어 - 광고가 늦게 뜰 때 본문이 아래로 밀리는 문제 해결',
                          'Preventing CLS - stopping async ads from pushing page content downward'),
                        P('높이가 0인 빈 div 대신 광고 크기만큼 minHeight를 미리 예약해 화면 안정성 유지',
                          'Reserve minHeight matching the ad unit so text never jumps on load'),
                        P('SPA에서는 Auto Ads 상단 앵커/전면 광고보다 수동 광고 단위 컴포넌트가 예측 가능',
                          'Manual ad slot components are more predictable than Auto Ads in SPAs'),
                    ),
                    concept(
                        P('무효 트래픽(IVT) 금지 - 테스트 중 본인 광고 클릭이나 클릭 유도 문구 절대 금지',
                          'No invalid traffic (IVT) - never click your own ads or incentivize clicks'),
                        P('개발 환경(import.meta.env.DEV)과 관리자·로그인 화면에서는 광고 렌더링 차단',
                          'Disable ad rendering in dev mode, login screens, and admin pages'),
                    ),
                )
            ],
            [
                code_block(
                    P('React · minHeight 예약 및 개발 환경 차단 AdSlot 예시', 'React · CLS-safe AdSlot component disabled in dev'),
                    "export function AdSlot({ slotId }) {\n  useEffect(() => {\n    if (import.meta.env.DEV) return;\n    try {\n      (window.adsbygoogle = window.adsbygoogle || []).push({});\n    } catch {}\n  }, [slotId]);\n\n  if (import.meta.env.DEV) return null;\n  return (\n    <div style={{ minHeight: '250px' }}>\n      <ins className=\"adsbygoogle\" data-ad-slot={slotId} />\n    </div>\n  );\n}",
                    'jsx',
                    64,
                ),
            ],
        ],
        sources=['https://support.google.com/adsense'],
    ),
    slide(
        'korean-payment-hub-concept',
        P('카카오페이 · 네이버페이 · 카드 간편 연동 전략', 'Simple Integration for KakaoPay, NaverPay, and Cards'),
        P('개별 계약 대신 통합 결제 모듈을 쓰는 이유와 테스트 키 → PG 심사 절차', 'Why unified payment SDKs save time and how onboarding works'),
        'single',
        [
            [
                concepts_block(
                    concept(
                        P('통합 결제 모듈 - 코드 한 번으로 신용카드 · 카카오페이 · 네이버페이 · 애플페이 동시 연결',
                          'Unified payment modules - connect cards, KakaoPay, and NaverPay in one SDK'),
                        P('토스페이먼츠는 PG사 직접 제공 위젯, 포트원 V2는 여러 PG사를 하나로 묶는 결제 허브',
                          'Toss Payments provides a direct PG widget; PortOne V2 unifies multiple PGs'),
                    ),
                    concept(
                        P('테스트 키 실습 vs 실서비스(Live) 전환 - 사업자 전 무료 실습 후 PG 심사 통과',
                          'Test keys vs. live launch - test freely first, then complete PG review'),
                        P('개발자센터 가입 즉시 test_ 키로 전 과정 실습 · 실제 과금은 사업자/통신판매업·약 3~7영업일 심사 필요',
                          'Use test_ keys immediately; live sales require business registration and 3–7 day PG review'),
                    ),
                ),
                table_block(
                    [P('선택지', 'Option'), P('지원 결제수단', 'Supported Methods'), P('연동 방식', 'Integration'), P('추천 상황', 'Best For')],
                    [
                        [P('토스페이먼츠 결제위젯 v2', 'Toss Payments Widget v2'), P('카드 · 카카오/네이버/토스페이 · 애플페이', 'Cards, Kakao/Naver/Toss/Apple Pay'),
                         P('위젯 SDK 1회 연동 · 어드민 UI 관리', 'Single widget SDK + console UI'), P('국내 웹 서비스 빠른 표준 구현', 'Fastest standard Korean web checkout')],
                        [P('포트원 V2 (PortOne V2)', 'PortOne V2'), P('토스·이니시스·KCP·카카오/네이버페이', 'Multiple Korean PGs + easy-pay'),
                         P('@portone/browser-sdk · channelKey 전환', 'Unified SDK; swap channelKey'), P('여러 PG 병행·추후 PG 교체 대비', 'Multi-PG routing or future switching')],
                        [P('Stripe / MoR (Paddle·Polar)', 'Stripe / MoR'), P('해외 카드 · Apple/Google Pay · 구독', 'Global cards, wallets, subscriptions'),
                         P('Checkout / MoR 호스팅 결제 페이지', 'Hosted Checkout / MoR links'), P('해외 고객 대상 SaaS·디지털 상품', 'Global SaaS & digital products')],
                    ],
                ),
            ]
        ],
        sources=['https://docs.tosspayments.com/guides/payment-widget/integration', 'https://developers.portone.io'],
    ),
    slide(
        'guide-payment-confirm',
        P('따라하기: 결제 신뢰 경계와 서버 최종 승인 흐름', 'Guide: Payment Trust Boundaries and Server Confirm'),
        P('클라이언트 성공 주소를 믿지 않고 서버에서 금액을 대조해 확정하는 4단계', 'Four-step server verification so payment amounts cannot be tampered with'),
        'visual',
        [
            [
                concepts_block(
                    concept(
                        P('클라이언트 successUrl 신뢰 금지 - 완료 화면 표시용일 뿐 결제 확정 근거가 아님',
                          'Never trust successUrl - it is for UI display, not proof of payment'),
                        P('사용자가 주소창 amount 값을 50,000 → 100으로 조작하거나 리다이렉트 직전 창을 닫을 수 있음',
                          'Users can tamper with URL params or close the browser before redirect loads'),
                    ),
                    concept(
                        P('서버 최종 승인 - DB 원주문 금액 대조 후 시크릿 키로 PG 승인 API 호출',
                          'Server confirm - match DB order amount before calling PG confirm with secret key'),
                        P('토스페이먼츠는 10분 내 /v1/payments/confirm · 포트원 V2는 GET /payments/{id} 단건 조회 검증',
                          'Toss requires /v1/payments/confirm within 10 min; PortOne verifies via GET payment'),
                    ),
                ),
                code_block(
                    P('Express · DB 금액 대조 후 토스페이먼츠 서버 승인 호출', 'Express · verify DB amount then call Toss confirm API'),
                    "const order = await db.findOrder(orderId);\nif (order.amount !== amount) return res.status(400).end();\n\nconst auth = Buffer.from(\n  `${process.env.TOSS_SECRET_KEY}:`\n).toString('base64');\nconst r = await fetch(\n  'https://api.tosspayments.com/v1/payments/confirm',\n  {\n    method: 'POST',\n    headers: {\n      Authorization: `Basic ${auth}`,\n      'Content-Type': 'application/json'\n    },\n    body: JSON.stringify({ paymentKey, orderId, amount })\n  }\n);",
                    'javascript',
                    66,
                ),
            ],
            [
                seq_block(
                    [P('React 브라우저', 'React Browser'), P('Express 서버 + DB', 'Express + DB'), P('PG (토스·포트원)', 'PG (Toss/PortOne)')],
                    [
                        msg(0, 1, P('1. 주문 생성 요청', '1. Create order')),
                        msg(1, 1, P('DB에 PENDING · 확정 금액 저장', 'Save PENDING order & amount'), focus=True),
                        msg(0, 2, P('2. 결제위젯/SDK 인증 진행', '2. Widget / SDK auth')),
                        msg(2, 0, P('successUrl (paymentKey·orderId)', 'successUrl (paymentKey, orderId)'), reply=True),
                        msg(0, 1, P('3. 서버 승인 요청 전달', '3. Send confirm request')),
                        msg(1, 2, P('4. 금액 대조 후 시크릿 키 /confirm', '4. Match amount & /confirm'), focus=True),
                        msg(2, 1, P('결제 승인 완료 (DONE)', 'Payment confirmed (DONE)'), reply=True),
                    ],
                    P('시크릿 키(test_sk_ / live_sk_)는 절대 프론트 코드에 넣지 않고 Express 서버에서만 사용',
                      'Secret keys must only live on the Express server, never in frontend code'),
                )
            ],
        ],
        sources=['https://docs.tosspayments.com/guides/payment-widget/integration', 'https://developers.portone.io'],
    ),
    slide(
        'guide-payment-webhook',
        P('따라하기: 결제 웹훅 서명 검증 · 멱등성 · 환불', 'Guide: Payment Webhooks, Idempotency, and Refunds'),
        P('가상계좌·비동기 결제 확정과 중복 전송 방지를 위한 백엔드 웹훅 구현', 'Verifying raw-body signatures, deduplicating retries, and issuing refunds'),
        'code',
        [
            [
                concepts_block(
                    concept(
                        P('웹훅(Webhook) - PG 서버가 결제 완료·취소 이벤트를 우리 서버로 직접 통보',
                          'Webhook - PG servers notifying your backend directly on payment state changes'),
                        P('모바일 앱 이탈 · 가상계좌 입금 완료 · 정기구독 갱신은 브라우저 리다이렉트만으로 처리 불가',
                          'Essential for virtual accounts, mobile drop-offs, and subscription renewals'),
                    ),
                    concept(
                        P('3대 필수 구현 규칙 - Raw Body 서명 검증 · 멱등성(중복 차단) · 빠른 200 응답',
                          'Three webhook rules - raw-body signature check, idempotency, fast 200 OK'),
                        P('전역 express.json() 이전에 express.raw/text로 원문을 받아 서명 검증해야 실패 방지',
                          'Read the raw body before JSON parsing so cryptographic signature checks pass'),
                        P('재전송(최대 7회 등)에 대비해 eventId/paymentId를 DB에 기록해 이중 지급 차단 · 환불은 /cancel 호출',
                          'Record eventId/paymentId in DB to block duplicates; refund via server /cancel API'),
                    ),
                )
            ],
            [
                code_block(
                    P('Express · Raw Body 웹훅 서명 검증과 중복 처리 방지 예시', 'Express · raw-body webhook signature check and idempotency'),
                    "app.post(\n  '/webhooks/payment',\n  express.raw({ type: 'application/json' }),\n  async (req, res) => {\n    const rawBody = req.body.toString('utf8');\n    await verifyWebhookSignature(rawBody, req.headers);\n\n    const event = JSON.parse(rawBody);\n    if (await db.hasProcessedEvent(event.id)) {\n      return res.status(200).send('OK');\n    }\n    await db.markProcessedAndFulfill(event);\n    res.status(200).send('OK');\n  }\n);",
                    'javascript',
                    66,
                ),
                note_block(P('서명 검증 도구: 포트원 PortOne.Webhook.verify · Stripe stripe.webhooks.constructEvent · 토스 webhook-signature 헤더',
                             'Verifiers: PortOne.Webhook.verify, stripe.webhooks.constructEvent, Toss signature header')),
            ],
        ],
        sources=[
            'https://docs.tosspayments.com/guides/webhook/integration',
            'https://developers.portone.io',
            'https://docs.stripe.com/webhooks/best-practices',
        ],
    ),
]
