"""Chapter 4: an introductory overview of web monetization (ads and payments).

The chapter introduces why monetization matters, the core structure of ads and
payments, which services students can adopt, and where to start. Implementation
details (SDK code, confirm API calls, webhook signature code) are left to each
service's official guide.
"""

from dsl import (
    P,
    concept,
    concepts_block,
    flow_block,
    note_block,
    slide,
    steps_block,
    table_block,
)

ADSENSE_ELIGIBILITY = 'https://support.google.com/adsense/answer/9724?hl=ko'
ADSENSE_ADS_TXT = 'https://support.google.com/adsense/answer/12171612?hl=ko'
ADFIT = 'https://adfit.kakao.com/'
ADFIT_GUIDE = 'https://kakaobusiness.gitbook.io/main/partner/adfit'
TOSS_KEYS = 'https://docs.tosspayments.com/reference/using-api/api-keys'
TOSS_WIDGET = 'https://docs.tosspayments.com/guides/v2/payment-widget/integration'
TOSS_WEBHOOK = 'https://docs.tosspayments.com/guides/v2/webhook'
PORTONE = 'https://developers.portone.io/'
STRIPE_CHECKOUT = 'https://docs.stripe.com/checkout/quickstart'
STRIPE_GLOBAL = 'https://stripe.com/global'
PADDLE = 'https://developer.paddle.com/get-started/how-paddle-works'

PASS = P('AI 맛집 추천 이용권 30회 · 3,000원', 'AI recommendation pass · 30 uses · ₩3,000')


def link(url, label, detail):
    return dict(kind='resource-link', url=url, label=label, detail=detail)


TOPICS = [
    (
        'monetization-need',
        P('웹 서비스의 운영 비용과 수익화', 'Operating Costs and Monetization'),
        P('이용자가 늘수록 커지는 운영 비용과 이를 충당하는 수익 구조',
          'Costs that grow with your users and the revenue models that cover them'),
    ),
    (
        'web-ad-revenue',
        P('웹 광고의 수익 구조', 'How Web Ads Generate Revenue'),
        P('광고 네트워크가 광고주의 광고를 사이트에 배정하고 수익을 나누는 방식',
          'How an ad network places advertisers’ ads on websites and shares the revenue'),
    ),
    (
        'ad-service-start',
        P('광고 서비스의 시작 단계', 'Getting Started with Website Ads'),
        P('Google AdSense · Kakao AdFit 신청 전 준비와 승인 후 광고 배치',
          'What to prepare before applying to Google AdSense or Kakao AdFit, and where ads go after approval'),
    ),
    (
        'ad-policy',
        P('광고 게재 정책', 'Ad Placement Policies'),
        P('광고 수익과 사용자 경험을 함께 지키기 위한 광고 운영 기준',
          'Rules that protect both your ad revenue and the user experience'),
    ),
    (
        'online-payment-pg',
        P('온라인 결제와 PG', 'Online Payments and Payment Service Providers'),
        P('서비스와 카드사·간편결제사 사이에서 결제를 연결하고 정산하는 결제대행사',
          'How a provider connects your checkout to payment methods and pays out funds'),
    ),
    (
        'payment-service-start',
        P('결제 연동 서비스의 시작 단계', 'Getting Started with Payment Integration'),
        P('결제 서비스의 선택과 테스트 결제부터 실제 판매까지의 순서',
          'Choosing a payment service and moving from test payments to real sales'),
    ),
    (
        'payment-server-check',
        P('결제 결과의 서버 확인', 'Confirming Payments on the Server'),
        P('토스페이먼츠 결제위젯 사례 · 저장된 주문과 결제 정보 대조 후 서버에서 승인 요청',
          'Toss Payments checkout flow · Verify the order on the server before requesting confirmation'),
    ),
    (
        'monetization-first-plan',
        P('내 프로젝트의 수익화 첫걸음', 'First Steps to Monetizing Your Project'),
        P('수익 방식과 이용할 서비스를 정하고 지금 시작할 수 있는 단계 찾기',
          'Choose a revenue model and a service, then find the step you can start now'),
    ),
]

BODIES = {
    'monetization-need': dict(
        layout='single',
        columns=[[
            concepts_block(concept(
                P('수익화 - 서비스 운영에 드는 비용을 충당하고 수익을 만드는 구조',
                  'Monetization - a way to cover a service’s operating costs and earn revenue'),
                P('운영 비용의 예 · 도메인 갱신 · 호스팅 · 데이터베이스 사용 · AI API 호출',
                  'Operating costs include domain renewals, hosting, database usage, and AI API calls'),
                P('트래픽과 요청이 늘면 호스팅과 API 사용료가 커질 수 있음',
                  'Higher traffic and more requests can increase hosting and API costs'),
            )),
            table_block(
                [P('구분', 'Aspect'), P('광고 기반', 'Ad-supported'), P('유료 상품·기능', 'Paid products or features')],
                [
                    [P('비용을 내는 사람', 'Who pays'),
                     P('광고주 · 방문자는 광고가 있는 콘텐츠를 무료로 이용', 'Advertisers fund free access to content'),
                     P('기능이나 상품을 이용하는 사용자', 'Users who buy a feature or product')],
                    [P('수익이 늘어나는 조건', 'Revenue grows with'),
                     P('광고 노출 증가', 'More ad impressions'),
                     P('유료 기능을 구매하는 사용자 증가', 'More users buying paid features')],
                    [P('어울리는 서비스', 'Good fit for'),
                     P('검색 유입이 많은 정보 · 콘텐츠 서비스', 'Content sites with search traffic'),
                     P('사용자가 직접 가치를 느끼는 기능 · 예약 · 디지털 상품',
                       'Paid features, bookings, or digital goods')],
                    [P('FoodMap 적용 예', 'FoodMap example'),
                     P('식당 상세 페이지 하단의 광고 영역', 'Ads below restaurant details'),
                     PASS],
                ],
            ),
        ]],
        note='1장의 도메인·호스팅 비용, 3장의 AI API 사용량과 비용을 이어받는 도입 장. FoodMap 적용 예와 이용권 금액은 설명용 가상 사례.',
    ),
    'web-ad-revenue': dict(
        layout='visual',
        columns=[
            [
                concepts_block(
                    concept(
                        P('광고 네트워크 - 광고주와 게시자를 연결해 여러 사이트에 광고를 게재하는 서비스',
                          'Ad network - a service that connects advertisers with publishers and serves ads across sites'),
                        P('Google AdSense · Kakao AdFit은 웹사이트용 광고 네트워크의 예',
                          'Google AdSense and Kakao AdFit are examples of ad networks for websites'),
                        P('사이트 운영자는 광고 영역만 제공 · 광고주를 직접 찾거나 계약할 필요 없음',
                          'Publishers provide ad space without negotiating directly with advertisers'),
                    ),
                    concept(
                        P('노출과 클릭 - 광고가 얼마나 게재되고 선택됐는지 보여주는 지표',
                          'Impressions and clicks - measures of ad delivery and interaction'),
                        P('노출은 광고가 방문자 화면에 한 번 표시된 것 · 클릭은 방문자가 광고를 누른 것',
                          'An impression counts an ad display · A click records an interaction with the ad link'),
                        P('방문이 늘면 광고가 표시될 기회가 증가 · 2장의 방문 데이터는 그 규모를 추정하는 데 활용',
                          'Use Chapter 2 traffic data to estimate how often visitors could see ads'),
                    ),
                ),
            ],
            [
                flow_block(
                    [
                        (P('광고주', 'Advertiser'),
                         P('광고 소재를 등록하고 예산을 설정', 'Submits ads and sets a campaign budget')),
                        (P('Google AdSense', 'Google AdSense'),
                         P('경매를 통해 게재 가능한 광고 선택', 'Runs an auction to select an eligible ad')),
                        (P('FoodMap 식당 상세 페이지', 'FoodMap restaurant detail page'),
                         P('광고 영역에 선택된 광고 표시', 'Displays the selected ad in its ad slot')),
                        (P('방문자', 'Visitor'),
                         P('식당 정보와 함께 광고 확인 · 관심 있으면 클릭', 'Sees the ad next to restaurant info and may click it')),
                    ],
                    P('콘텐츠용 AdSense는 광고 노출을 기준으로 게시자에게 수익을 배분',
                      'AdSense for Content pays publishers based on ad impressions'),
                ),
            ],
        ],
        sources=[ADSENSE_ELIGIBILITY, ADFIT,
                 'https://support.google.com/adsense/answer/180195?hl=en',
                 'https://support.google.com/adsense/answer/160525?hl=en'],
        note='배분 비율·지급 기준 금액·노출 단가(CPM)와 클릭 단가(CPC)는 서비스와 시기에 따라 다르므로 슬라이드에 수치를 두지 않음. '
             '조사 시점의 수치는 materials/ch04-monetization-ads-payments.md에 기록.',
    ),
    'ad-service-start': dict(
        layout='split',
        columns=[
            [
                steps_block(
                    (P('사이트 준비', 'Prepare the site'),
                     P('직접 소유한 도메인(1장) · 고유한 콘텐츠가 있는 페이지 · 개인정보 처리방침 페이지',
                       'A domain you own (Chapter 1), pages with original content, and a privacy policy page')),
                    (P('가입과 사이트 등록', 'Sign up and add your site'),
                     P('광고 서비스에 사이트를 추가하고 안내된 방법으로 소유권 확인',
                       'Add your site and verify ownership using the provider’s instructions')),
                    (P('심사 결과 확인', 'Wait for review'),
                     P('사이트 내용과 정책 준수 여부 심사 · 결과까지 며칠에서 몇 주 소요 가능',
                       'The network reviews your content and policy compliance, which can take days or weeks')),
                    (P('광고 영역 배치', 'Place ad units'),
                     P('승인 후 광고 단위를 만들고 발급된 코드를 콘텐츠 페이지에 추가',
                       'After approval, create ad units and add their code to your content pages')),
                ),
            ],
            [
                link(ADSENSE_ELIGIBILITY,
                     P('Google AdSense 이용 자격 요건', 'Google AdSense eligibility requirements'),
                     P('신청 전에 확인할 사이트 소유 · 콘텐츠 · 정책 조건',
                       'Site ownership, content, and policy conditions to check before applying')),
                link(ADFIT,
                     P('Kakao AdFit', 'Kakao AdFit'),
                     P('국내 광고 네트워크 · 카카오의 사전 승인이나 초대 후 가입',
                       'A Korean ad network that requires prior approval or an invitation from Kakao')),
                concepts_block(concept(
                    P('ads.txt - 사이트의 광고 인벤토리를 판매할 권한이 있는 업체 목록',
                      'ads.txt - a list of authorized sellers of your site’s ad inventory'),
                    P('도메인의 루트 주소 /ads.txt에 게시 · AdSense에서는 필수가 아닌 권장 항목',
                      'Publish at /ads.txt on your domain · Optional and strongly recommended for AdSense'),
                    P('광고 구매자가 위조된 광고 인벤토리를 식별하는 데 도움',
                      'Helps ad buyers identify counterfeit inventory'),
                    P('Vite 프로젝트는 public 폴더에 저장 · 배포 후 브라우저에서 텍스트로 열리는지 확인',
                      'In Vite, save it as public/ads.txt · After deployment, verify that /ads.txt returns plain text'),
                )),
            ],
        ],
        sources=[ADSENSE_ELIGIBILITY, 'https://support.google.com/adsense/answer/7584263?hl=en',
                 ADSENSE_ADS_TXT, 'https://iabtechlab.com/ads-txt/', ADFIT, ADFIT_GUIDE,
                 'https://adfit.kakao.com/web/html/stipulation_kakao.html'],
        note='심사에는 실제 도메인과 콘텐츠가 필요해 수업 중에는 진행하지 않음. ads.txt 형식: '
             '"google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0" (광고 시스템, 게시자 ID, 관계, 인증 기관 ID). '
             'SPA 배포 설정이 모든 경로를 index.html로 돌려보내면 /ads.txt도 HTML로 응답할 수 있음.',
    ),
    'ad-policy': dict(
        layout='single',
        columns=[[
            concepts_block(concept(
                P('광고 게재 정책 - 광고 네트워크가 사이트 운영자에게 요구하는 클릭 · 화면 · 배치 기준',
                  'Ad policies - the rules an ad network sets for clicks, pages, and ad placement'),
                P('무효 트래픽 수익 차감 가능 · 광고 게재 제한이나 계정 정지 가능',
                  'Invalid traffic can reduce earnings, limit ad serving, or lead to account suspension'),
            )),
            table_block(
                [P('지켜야 할 기준', 'Rule'), P('문제가 되는 상황', 'Problem'), P('실천 방법', 'What to do')],
                [
                    [P('무효 트래픽 방지 · 인위적 노출과 실수·보상에 의한 클릭',
                       'Prevent invalid traffic · artificial impressions and accidental or incentivized clicks'),
                     P('개발 중 본인 광고 클릭 · “광고를 눌러 주세요” 같은 클릭 유도',
                       'Clicking your own ads during development, or asking visitors to click ads'),
                     P('개발 환경에서는 광고 숨김 · 클릭 요청이나 보상 문구 금지',
                       'Hide ads in development and never ask for or reward clicks')],
                    [P('광고로 인한 레이아웃 이동 방지(2주차 CLS 지표)',
                       'Prevent ad-related layout shifts (CLS metric, Week 2)'),
                     P('식당 정보를 읽는 중 광고가 나타나 본문이 밀림 · 의도하지 않은 광고 클릭',
                       'An ad appears while someone reads restaurant info, pushing the text and causing accidental clicks'),
                     P('광고가 로드되기 전에 광고 영역을 확보', 'Reserve space for the ad slot before it loads')],
                    [P('내용이 있는 화면에만 게재', 'Show ads only on pages with content'),
                     P('로그인 · 오류 · 빈 화면의 광고', 'Ads on login, error, or empty pages'),
                     P('식당 상세처럼 내용이 있는 페이지에만 광고 영역 배치',
                       'Place ad spaces only on pages with real content, such as restaurant details')],
                ],
            ),
        ]],
        sources=['https://support.google.com/adsense/answer/48182?hl=ko',
                 'https://support.google.com/adsense/answer/16737?hl=en',
                 'https://web.dev/articles/optimize-cls'],
        note='자동 광고는 광고 위치를 광고 네트워크가 정해 화면 밀림을 예측하기 어려움. 위치를 직접 정하는 수동 광고 단위와 최소 높이 지정이 기본 대응.',
    ),
    'online-payment-pg': dict(
        layout='visual',
        columns=[
            [
                concepts_block(concept(
                    P('PG(결제대행사) - 판매자를 대신해 카드사 · 간편결제사와 결제를 연결하고 대금을 정산하는 회사',
                      'Payment service provider (PSP) - a company that processes payments and pays out funds to merchants'),
                    P('한 번의 연동으로 여러 결제수단을 연결할 수 있음',
                      'Often called a PG in Korea · One integration can cover multiple payment methods'),
                    P('PG를 통해 신용카드와 카카오페이·네이버페이 같은 디지털 지갑을 제공할 수 있음',
                      'A PSP can offer cards and digital wallets such as Kakao Pay and Naver Pay'),
                    P('디지털 지갑은 저장된 결제수단을 사용 · PIN이나 생체 인증을 요구할 수 있음',
                      'Digital wallets use saved payment methods and may require a PIN or biometrics'),
                    P('토스페이먼츠 · KG이니시스 · NHN KCP는 국내 PG의 예',
                      'Korean PSPs · Toss Payments, KG Inicis, and NHN KCP'),
                )),
            ],
            [
                flow_block(
                    [
                        (P('구매자', 'Buyer'),
                         P('FoodMap에서 AI 맛집 추천 이용권 구매 선택', 'Chooses to buy the AI recommendation pass on FoodMap')),
                        (P('PG', 'Payment service provider'),
                         P('결제창 표시 · 선택한 결제수단에 맞춰 승인 요청 전달', 'Displays checkout and routes the authorization request')),
                        (P('카드 발급사 · 간편결제사', 'Card issuer or wallet provider'),
                         P('결제 승인 여부를 판단해 반환', 'Returns the authorization decision')),
                        (P('FoodMap', 'FoodMap'),
                         P('PG가 수수료를 뺀 금액을 정해진 주기에 정산', 'Receives a scheduled payout from the PSP, minus fees')),
                    ],
                ),
            ],
        ],
        sources=[TOSS_WIDGET, PORTONE,
                 'https://stripe.com/resources/more/payment-processor-vs-payment-gateway'],
        note='이용권 판매는 설명용 가상 사례. PG 수수료율과 정산 주기는 계약 조건에 따라 다르므로 수치를 두지 않음. 조사 시점의 수치는 자료 문서에 기록.',
    ),
    'payment-service-start': dict(
        layout='split',
        columns=[
            [
                steps_block(
                    (P('개발자 계정 만들기', 'Create a developer account'),
                     P('클라이언트 키로 결제 SDK 초기화 · 시크릿 키는 서버 전용',
                       'Use the client key to initialize the checkout SDK · Keep the secret key on the server')),
                    (P('테스트 결제', 'Make a test payment'),
                     P('문서용 테스트 키로 지원되는 결제수단의 결제와 취소를 실제 출금 없이 시험',
                       'Use sample test keys to simulate payments and cancellations for supported methods')),
                    (P('결제 서비스 신청', 'Apply for a merchant account'),
                     P('사업자 정보 · 이용약관과 환불 정책 페이지 등 PG가 요구하는 조건 확인',
                       'Check the provider’s requirements for business details, terms, and a refund policy')),
                    (P('가맹점 심사와 키 교체', 'Switch to live keys after approval'),
                     P('PG 심사를 통과한 뒤 테스트 키를 실제 결제용 라이브 키로 교체',
                       'Replace test keys with live keys for real transactions')),
                ),
                note_block(P('시크릿 키는 3장의 AI API 키처럼 서버 환경변수에만 보관',
                             'Keep the secret key in server environment variables, like the AI API key in Chapter 3')),
            ],
            [
                link(TOSS_WIDGET,
                     P('토스페이먼츠 결제위젯 연동 가이드', 'Toss Payments widget integration guide'),
                     P('국내 PG · 하나의 결제창으로 카드와 간편결제 연결', 'A Korean PSP that supports cards and digital wallets in one checkout')),
                link(PORTONE,
                     P('포트원 개발자센터', 'PortOne developer center'),
                     P('여러 PG를 같은 코드로 연결하는 결제 연동 서비스', 'One integration for multiple payment providers')),
                link(STRIPE_CHECKOUT,
                     P('Stripe Checkout 시작 문서', 'Stripe Checkout quickstart'),
                     P('해외 결제의 대표 서비스 · 한국은 현재 가입 지원 국가 목록에 없음',
                       'Merchant onboarding is currently unavailable for businesses registered in South Korea')),
                link(PADDLE,
                     P('Paddle 개발자 문서', 'Paddle developer docs'),
                     P('판매 대행(MoR) · 판매의 법적 주체로서 해외 판매의 세금과 환불을 대신 처리',
                       'A merchant of record (MoR) that acts as the legal seller and handles sales tax and refunds')),
            ],
        ],
        sources=[TOSS_WIDGET, TOSS_KEYS, PORTONE, STRIPE_CHECKOUT, STRIPE_GLOBAL, PADDLE],
        note='수업 중 활동은 토스페이먼츠 개발자센터 가입과 문서용 테스트 키 확인까지. 토스페이먼츠: 신청 전에는 체험 상점의 일부 테스트 키와 문서용 테스트 키만 확인 가능, 결제위젯(주문서형) 연동 키는 전자결제 신청 이후 확인. '
             '가상계좌는 계약 후 발급되는 테스트 키로만 시험 가능. 심사 기간과 제출 서류는 PG와 결제수단에 따라 다름. Paddle의 판매자 가입 조건은 공식 문서에서 별도 확인.',
    ),
    'payment-server-check': dict(
        layout='visual',
        columns=[
            [
                concepts_block(concept(
                    P('결제 승인 - 구매자 인증 결과를 바탕으로 서버가 결제사에 확정을 요청하는 단계',
                      'Payment confirmation - a server-side request to finalize an authenticated payment'),
                    P('결제 금액은 브라우저를 거쳐 전달되는 값 · 사용자가 바꿀 수 있는 클라이언트 입력(8주차 신뢰 경계)',
                      'Treat the amount from the browser as untrusted client input (Week 8)'),
                    P('서버는 주문을 만들 때 저장한 금액을 기준으로 판단 · 다르면 결제를 확정하지 않음',
                      'Use the stored order total as the source of truth'),
                    P('결제 확정 요청에는 시크릿 키가 필요하므로 서버만 수행',
                      'Authenticate the confirmation request with a server-side secret key'),
                    P('웹훅은 결제 상태가 바뀌면 서버에 알림',
                      'Webhooks notify the server of payment status changes'),
                )),
            ],
            [
                flow_block(
                    [
                        (P('주문 저장 · 서버', 'Save the order · server'),
                         PASS),
                        (P('결제창 인증 · 브라우저와 PG', 'Authenticate at checkout · browser and PSP'),
                         P('구매자가 카드 또는 디지털 지갑으로 결제를 인증', 'The buyer authenticates the payment with a card or digital wallet')),
                        (P('금액 대조와 승인 요청 · 서버', 'Verify and request confirmation · server'),
                         P('받은 금액이 저장된 주문의 3,000원과 같을 때만 토스페이먼츠에 승인 요청',
                           'Request confirmation only if the amount matches the stored total of ₩3,000')),
                        (P('주문 완료 · 서버', 'Complete the order · server'),
                         P('토스페이먼츠 응답이 DONE이면 결제 완료로 기록하고 이용권 지급', 'When Toss Payments returns DONE, mark the order as paid and grant the pass')),
                    ],
                ),
            ],
        ],
        sources=[TOSS_WIDGET, TOSS_WEBHOOK, 'https://docs.tosspayments.com/reference#payment-status',
                 'https://docs.tosspayments.com/reference/using-api/webhook-events',
                 'https://developers.portone.io/opi/ko/integration/start/v2/checkout?v=v2'],
        note='흐름은 토스페이먼츠 결제위젯 기준이며 실제 코드는 각 서비스의 연동 가이드에서 확인. 토스페이먼츠는 인증 후 10분 안에 승인 API를 호출해야 결제가 유효. 모든 웹훅에 서명 헤더가 있으며, 결제 웹훅은 서명 검증 후에도 결제 조회 API로 금액·상태를 다시 확인하도록 안내. '
             '결제창을 닫는 동작 자체는 상태 변경 웹훅의 발송 조건이 아님. '
             '웹훅에는 10초 안에 200으로 응답해야 하며 실패 시 최대 7회 재전송되므로 같은 알림의 중복 반영을 막는 처리 필요(8주차 중복 요청 처리). '
             '포트원 V2의 기본 흐름은 결제창에서 결제가 완료되고 서버가 결제 조회로 금액과 상태를 확인. 금액 대조 원칙은 동일.',
    ),
    'monetization-first-plan': dict(
        layout='single',
        columns=[[
            table_block(
                [P('정할 항목', 'Item'), P('내 프로젝트에서 작성할 내용', 'What to write for your project')],
                [
                    [P('수익 방식', 'Revenue model'),
                     P('광고와 결제 중 선택과 그 이유 · 비용을 내는 사람',
                       'Ad-supported, paid products or features, or both · Explain who pays and why')],
                    [P('광고 위치 또는 판매 상품', 'Ad placement or product'),
                     P('광고를 둘 콘텐츠 페이지 · 판매할 기능과 가격',
                       'Content pages for ads, or the feature you will sell and its price')],
                    [P('이용할 서비스', 'Service'),
                     P('선택한 광고 · 결제 서비스와 공식 시작 문서 링크',
                       'The ad or payment service you chose and its official getting-started page')],
                    [P('지금 시작할 단계', 'First step you can take today'),
                     P('개인정보 처리방침 작성 · 결제 개발자센터 가입 · 문서용 테스트 키로 테스트 결제 1건 등',
                       'Draft a privacy policy, create a developer account, or use the provider’s sample test keys to run a test payment')],
                    [P('실제 운영 전 조건', 'Before going live'),
                     P('선택한 서비스의 운영 전 조건 확인 · 사이트 승인이나 가맹점 확인 등',
                       'List your provider’s launch requirements, such as site approval or merchant verification')],
                ],
            ),
        ]],
        note='테스트 키 결제는 실제 출금 없이 수업 프로젝트에서 바로 확인 가능.',
    ),
}

SLIDES = [slide(ident, title, lead, **BODIES[ident]) for ident, title, lead in TOPICS]
