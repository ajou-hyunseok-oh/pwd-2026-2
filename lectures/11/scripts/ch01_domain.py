"""Chapter 01: Buying a domain and connecting a deployed web service."""

from dsl import (
    P,
    code_block,
    concept,
    concepts_block,
    figure_block,
    flow_block,
    note_block,
    slide,
    steps_block,
    table_block,
)

SLIDES = [
    slide(
        'domain-concept',
        P('도메인 (Domain)의 이해', 'Understanding Web Domains'),
        P('숫자 IP 주소 대신 사람이 읽고 기억하기 쉽게 붙인 내 서비스의 고유 주소', 'A human-readable address that replaces numeric IP addresses for your service'),
        'visual',
        [
            [
                concepts_block(
                    concept(
                        P('도메인 - 서버의 숫자 IP 주소를 대신하는 사람용 웹사이트 이름',
                          'Domain - a human-friendly website name standing in for a numeric IP'),
                        P('컴퓨터는 76.76.21.21 같은 숫자 IP로 통신하지만, 사용자는 foodmap.kr 같은 문자로 접속',
                          'Computers route via numeric IPs, while visitors type readable names like foodmap.kr'),
                        P('집의 위도·경도 좌표가 IP라면, 누구나 부르기 쉬운 도로명 주소가 도메인',
                          'If GPS coordinates are an IP address, a street address is the domain'),
                    ),
                    concept(
                        P('독립된 브랜드 주소 - 호스팅 업체를 옮겨도 서비스 주소 유지',
                          'Portable brand address - keep the same URL even if hosting changes'),
                        P('임시 배포 주소(*.vercel.app) 대신 내 도메인을 쓰면 홍보 링크와 검색 평가 누적',
                          'Replacing temporary URLs preserves shared links and search authority'),
                    ),
                )
            ],
            [
                figure_block(
                    'assets/domain-concept.jpg',
                    P('도메인 이름 foodmap.kr이 서버 IP 주소 76.76.21.21에 연결되는 개념도',
                      'Diagram showing the domain foodmap.kr mapping to server IP 76.76.21.21'),
                    P('기억하기 쉬운 도메인 이름이 실제 서버의 숫자 IP 주소를 가리키는 구조',
                      'A memorable domain name maps to the numeric IP address of your server'),
                )
            ],
        ],
        sources=['https://vercel.com/docs/domains'],
    ),
    slide(
        'dns-server-concept',
        P('DNS 서버 (DNS Server)의 이해', 'Understanding DNS Servers'),
        P('도메인 이름을 실제 서버 주소로 변환해 브라우저에 안내하는 인터넷 전화번호부', 'The internet directory translating domain names into server addresses'),
        'visual',
        [
            [
                concepts_block(
                    concept(
                        P('DNS 서버 - 도메인에 연결된 실제 서버 주소를 알려주는 안내 시스템',
                          'DNS Server - the lookup service telling browsers which server owns a domain'),
                        P('사용자가 foodmap.kr을 입력하면 브라우저가 먼저 DNS 서버에 실제 주소를 문의',
                          'When a user types foodmap.kr, the browser asks a DNS server where to connect'),
                        P('DNS 서버가 저장된 연결표(DNS 레코드)에서 IP 또는 호스팅 주소를 찾아 응답',
                          'The DNS server returns the IP or host target stored in its DNS records'),
                    ),
                    concept(
                        P('관리처 분리 가능 - 도메인 구입처와 다른 DNS 서버(Cloudflare 등) 사용 가능',
                          'Independent management - DNS can run on Cloudflare or your registrar'),
                        P('네임서버(NS) 설정만 바꾸면 도메인 소유권은 유지한 채 DNS 관리 도구만 교체 가능',
                          'Changing nameservers switches DNS management without moving domain ownership'),
                    ),
                )
            ],
            [
                figure_block(
                    'assets/dns-server-concept.jpg',
                    P('브라우저가 DNS 서버에 foodmap.kr의 IP를 조회해 웹 서버로 연결하는 개념도',
                      'Diagram showing a browser querying a DNS server for foodmap.kr and reaching the web server'),
                    P('브라우저가 DNS 서버에서 연결표를 조회한 뒤 실제 웹 서버로 접속하는 과정',
                      'How a browser looks up a domain in DNS before connecting to the web server'),
                )
            ],
        ],
        sources=['https://developers.cloudflare.com/dns/'],
    ),
    slide(
        'web-hosting-concept',
        P('웹 호스팅 (Web Hosting)의 이해', 'Understanding Web Hosting'),
        P('실제 웹사이트 화면 파일과 백엔드 API 코드를 24시간 실행해 응답하는 서버 공간', 'The 24/7 server infrastructure running your web UI and backend API'),
        'visual',
        [
            [
                concepts_block(
                    concept(
                        P('웹 호스팅 - 완성된 코드와 파일을 올려 두고 전 세계 요청에 응답하는 서버',
                          'Web Hosting - always-on servers serving your deployed code to users'),
                        P('도메인이 간판·도로명 주소라면, 웹 호스팅은 실제로 손님을 맞이하는 가게 건물',
                          'If the domain is the street address, web hosting is the actual building'),
                        P('내 노트북을 꺼도 24시간 접속 가능하도록 클라우드 서버가 화면과 데이터를 제공',
                          'Cloud servers keep your app online 24/7 even when your laptop is off'),
                    ),
                    concept(
                        P('역할별 분리 호스팅 - 프론트엔드(Vercel)와 백엔드(Render)를 각각 최적화 배치',
                          'Split hosting by role - Vercel for frontend UI and Render for backend API'),
                        P('도메인·DNS·호스팅 회사가 서로 달라도 표준 DNS 레코드로 자유롭게 연결 가능',
                          'Any registrar, DNS provider, and web host work together via standard DNS'),
                    ),
                )
            ],
            [
                figure_block(
                    'assets/web-hosting-concept.jpg',
                    P('Vercel 프론트엔드 호스팅과 Render 백엔드 호스팅이 사용자 기기에 응답하는 개념도',
                      'Diagram showing Vercel frontend hosting and Render backend hosting serving user devices'),
                    P('프론트엔드(Vercel)와 백엔드(Render) 호스팅이 역할을 나누어 사용자 요청에 응답',
                      'Frontend (Vercel) and backend (Render) hosting serving live requests 24/7'),
                )
            ],
        ],
        sources=['https://vercel.com/docs/domains', 'https://render.com/docs/custom-domains'],
    ),
    slide(
        'dns-record-types',
        P('DNS 레코드의 종류와 루트·서브도메인 규칙', 'DNS Record Types and Root vs. Subdomain Rules'),
        P('도메인을 서버에 연결할 때 실제로 입력하는 4가지 레코드 이해', 'Understanding the four DNS records entered when connecting a site'),
        'visual',
        [
            [
                concepts_block(
                    concept(
                        P('루트(Apex)와 서브도메인 - example.com과 www·api.example.com의 구분',
                          'Apex vs. subdomain - distinguishing example.com from www and api'),
                        P('DNS 패널에서 루트 도메인은 보통 @ 기호 또는 빈칸으로 입력',
                          'Root domains are entered as @ or left blank in DNS panels'),
                        P('프론트엔드는 @/www, 백엔드 API는 api 서브도메인으로 나누는 구조가 표준',
                          'Standard split: @/www for frontend UI and api for the backend API'),
                    ),
                    concept(
                        P('Apex CNAME 제한 - 루트 도메인(@)에는 표준 CNAME 설정 불가 (RFC 1034)',
                          'Apex CNAME limit - root domains cannot use standard CNAME records'),
                        P('루트에는 숫자 IP를 가리키는 A 레코드(또는 Cloudflare CNAME Flattening) 사용',
                          'Use an A record (IPv4) or DNS-level flattening for root domains'),
                    ),
                )
            ],
            [
                table_block(
                    [P('레코드', 'Record'), P('연결 대상', 'Points To'), P('실전 용도와 주의점', 'Practical Use & Caveat')],
                    [
                        [P('A', 'A'), P('IPv4 주소', 'IPv4 address'),
                         P('루트 도메인(@) → Vercel(76.76.21.21) 등 연결', 'Map apex (@) to Vercel or Render IPv4')],
                        [P('AAAA', 'AAAA'), P('IPv6 주소', 'IPv6 address'),
                         P('Render 연결 시 기존 AAAA 레코드 반드시 삭제', 'Remove AAAA records when using Render')],
                        [P('CNAME', 'CNAME'), P('다른 도메인 이름', 'Another domain'),
                         P('www → cname.vercel-dns.com · api → *.onrender.com', 'Map www or api subdomains to host targets')],
                        [P('TXT', 'TXT'), P('검증 문자열', 'Verification text'),
                         P('호스팅·Google Search Console 소유권 확인용', 'Prove domain ownership to hosts and Google')],
                    ],
                ),
                note_block(P('TTL(Time To Live)은 DNS 캐시 유지 시간 — 설정 변경 전에는 짧게(Auto/300초) 두면 반영 확인이 빠름',
                             'TTL controls DNS cache duration — keep it low (Auto/300s) before making changes')),
            ],
        ],
        sources=['https://vercel.com/docs/domains', 'https://render.com/docs/custom-domains'],
    ),
    slide(
        'guide-buy-domain',
        P('따라하기: 도메인 구입과 등록기관 선택', 'Guide: Buying a Domain and Choosing a Registrar'),
        P('2026년 대중적 등록기관 비교와 초심자 추천 구입·DNS 위임 절차', 'Comparing popular registrars and step-by-step purchase setup'),
        'single',
        [
            [
                concepts_block(
                    concept(
                        P('구입 전 3가지 확인 기준 - 갱신가 · WHOIS 개인정보 보호 · 네임서버 자유도',
                          'Three checks before buying - renewal price, WHOIS privacy, nameserver freedom'),
                        P('첫해 할인보다 2년차 이후 갱신 비용과 무료 WHOIS 개인정보 숨김 여부 확인 필수',
                          'Check renewal pricing and free WHOIS privacy, not just first-year promos'),
                    ),
                    concept(
                        P('국내 실무 추천 조합 - 가비아(.kr/세금계산서) 구입 → Cloudflare DNS 위임',
                          'Popular Korea setup - buy on Gabia (.kr/tax invoice) and delegate DNS to Cloudflare'),
                        P('글로벌 개인 프로젝트는 Cloudflare Registrar 또는 Porkbun이 비용·UI 모두 간편',
                          'For solo global projects, Cloudflare Registrar or Porkbun offers clean pricing'),
                    ),
                ),
                table_block(
                    [P('등록기관', 'Registrar'), P('.com 연 비용', '.com Cost / yr'), P('WHOIS 보호', 'WHOIS Privacy'), P('특징 및 추천 대상', 'Strengths & Best Fit')],
                    [
                        [P('Cloudflare Registrar', 'Cloudflare Registrar'), P('~$11.17 (원가)', '~$11.17 (at-cost)'),
                         P('무료', 'Free'), P('최저 유지비 · Cloudflare DNS 고정 사용 시 최적', 'Lowest renewal cost; requires Cloudflare DNS')],
                        [P('Porkbun', 'Porkbun'), P('~$11.81 (균일)', '~$11.81 (flat)'),
                         P('무료', 'Free'), P('업셀 없는 깔끔한 UI · 외부 네임서버 자유 변경', 'Clean UI, no upsells, flexible nameservers')],
                        [P('Namecheap', 'Namecheap'), P('갱신 ~$15~18', 'Renews ~$15–18'),
                         P('무료', 'Free'), P('24/7 라이브 채팅 지원 · 2년차 갱신가 상승 주의', '24/7 live chat; watch higher renewal prices')],
                        [P('가비아 (Gabia)', 'Gabia'), P('.kr 유리', 'Best for .kr'),
                         P('기본/옵션', 'Basic/add-on'), P('국내 세금계산서·한국어 지원 · DNS는 Cloudflare 위임 권장', 'Korean tax invoice & support; pair with Cloudflare DNS')],
                    ],
                ),
            ]
        ],
        sources=['https://developers.cloudflare.com/registrar/'],
    ),
    slide(
        'guide-connect-vercel-render',
        P('따라하기: Vercel과 Render 커스텀 도메인 연결', 'Guide: Connecting Domains on Vercel and Render'),
        P('제작한 React 프론트엔드와 Express API 서버에 내 도메인을 붙이는 순서', 'Step-by-step DNS setup for your React frontend and Express API'),
        'visual',
        [
            [
                steps_block(
                    (P('호스팅 대시보드에 도메인 먼저 추가', 'Add domains in hosting dashboards first'),
                     P('Vercel(Settings > Domains)에 example.com·www 추가 / Render(Custom Domains)에 api.example.com 추가',
                       'Add example.com & www in Vercel; add api.example.com in Render')),
                    (P('DNS 관리 패널에 레코드 입력', 'Enter DNS records in your DNS panel'),
                     P('안내받은 A·CNAME·TXT 값을 등록기관(또는 Cloudflare DNS)에 복사 입력',
                       'Copy the host-provided A, CNAME, and TXT values into DNS settings')),
                    (P('Cloudflare 사용 시 프록시 설정 확인', 'Check Cloudflare Proxy status'),
                     P('초기 검증·인증서 발급 시 반드시 DNS only(회색 구름) 선택',
                       'Set Proxy to DNS only (grey cloud) so automated SSL succeeds')),
                    (P('전파 및 HTTPS 발급 확인', 'Verify propagation and HTTPS'),
                     P('대시보드 Verified 표시 확인 후 브라우저에서 https://example.com 접속',
                       'Wait for Verified status and open https://example.com in a browser')),
                )
            ],
            [
                table_block(
                    [P('호스트(Name)', 'Host'), P('타입', 'Type'), P('연결 값(Value)', 'Target Value')],
                    [
                        [P('@ (루트)', '@ (apex)'), P('A', 'A'), P('76.76.21.21 (Vercel)', '76.76.21.21 (Vercel)')],
                        [P('www', 'www'), P('CNAME', 'CNAME'), P('cname.vercel-dns.com', 'cname.vercel-dns.com')],
                        [P('api', 'api'), P('CNAME', 'CNAME'), P('your-app.onrender.com', 'your-app.onrender.com')],
                    ],
                ),
                code_block(
                    P('터미널 · DNS 연결과 HTTPS 응답 확인 명령', 'Terminal · verify DNS lookup and HTTPS response'),
                    'nslookup api.example.com\ncurl -I https://api.example.com/health',
                    'bash',
                    54,
                ),
                note_block(P('Vercel에서 example.com ↔ www 간 301 리다이렉트 설정 · Render 루트 연결 시 기존 AAAA 레코드 삭제 필수',
                             'Enable 301 apex/www redirect on Vercel; delete any AAAA record on Render apex')),
            ],
        ],
        sources=['https://vercel.com/docs/domains', 'https://render.com/docs/custom-domains'],
    ),
    slide(
        'samesite-https-concept',
        P('HTTPS 자동 인증서와 Same-Site 도메인 통합', 'Auto HTTPS Certificates and Same-Site Unification'),
        P('도메인을 하나로 묶었을 때 보안 통신과 브라우저 쿠키 동작이 쉬워지는 이유', 'How unified domains automate TLS and simplify cookie handling'),
        'split',
        [
            [
                concepts_block(
                    concept(
                        P('자동 HTTPS/TLS - DNS 검증 완료 시 Let’s Encrypt 인증서 무료 발급·갱신',
                          'Auto HTTPS/TLS - free Let’s Encrypt certificates issued after DNS verification'),
                        P('Vercel·Render 모두 HTTP 접속을 HTTPS로 자동 전환해 전송 구간 암호화 유지',
                          'Both Vercel and Render redirect HTTP to HTTPS automatically'),
                    ),
                    concept(
                        P('Same-Origin vs Same-Site - 쿠키와 CORS가 보는 도메인 경계의 차이',
                          'Same-Origin vs. Same-Site - different boundaries for CORS and cookies'),
                        P('example.com과 api.example.com은 호스트가 달라 여전히 Cross-Origin(CORS 필요)',
                          'Different hosts mean they remain Cross-Origin, so CORS still applies'),
                        P('하지만 같은 루트(example.com)를 공유하는 Same-Site가 되어 SameSite=Lax 쿠키 작동',
                          'Sharing the same root domain makes them Same-Site, enabling SameSite=Lax'),
                    ),
                )
            ],
            [
                table_block(
                    [P('비교 항목', 'Aspect'), P('임시 주소 배포 (8주차)', 'Default Host URLs'), P('커스텀 도메인 통합 (11주차)', 'Unified Custom Domain')],
                    [
                        [P('프론트 / API 주소', 'UI / API URL'), P('*.vercel.app / *.onrender.com', '*.vercel.app / *.onrender.com'),
                         P('example.com / api.example.com', 'example.com / api.example.com')],
                        [P('Same-Origin 여부', 'Same-Origin?'), P('다름 (CORS 필요)', 'No (CORS required)'),
                         P('다름 (CORS 필요)', 'No (CORS required)')],
                        [P('Same-Site 여부', 'Same-Site?'), P('다름 (Cross-Site)', 'No (Cross-Site)'),
                         P('같음 (Same-Site)', 'Yes (Same-Site)')],
                        [P('세션 쿠키 속성', 'Session Cookie'), P('SameSite=None; Secure 필수', 'SameSite=None; Secure required'),
                         P('SameSite=Lax; Secure 가능', 'SameSite=Lax; Secure works')],
                    ],
                )
            ],
        ],
        sources=['https://web.dev/articles/same-site-same-origin', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies'],
    ),
    slide(
        'guide-post-domain-update',
        P('따라하기: 도메인 전환 후 4곳 설정 일괄 갱신', 'Guide: Updating Four Configs After Domain Switch'),
        P('도메인만 바꾸고 로그인·API가 깨지지 않도록 반드시 수정할 체크리스트', 'Checklist to keep API calls and social login working on the new domain'),
        'code',
        [
            [
                concepts_block(
                    concept(
                        P('프록시 신뢰 설정 - Render 뒤에서 Express가 HTTPS 요청을 올바르게 인식',
                          'Trust proxy - letting Express detect HTTPS behind Render’s load balancer'),
                        P('app.set("trust proxy", 1) 누락 시 Secure 쿠키가 발급되지 않는 오류 발생',
                          'Without trust proxy, Express may treat HTTPS traffic as HTTP and skip Secure cookies'),
                    ),
                    concept(
                        P('빌드 시점 주입 주의 - React VITE_* 변수는 값 변경 후 재배포(재빌드) 필수',
                          'Build-time env - React VITE_* changes require a fresh Vercel redeploy'),
                        P('Supabase Redirect URLs와 소셜 로그인 콘솔에도 새 도메인을 함께 등록',
                          'Update Supabase Redirect URLs and OAuth provider consoles together'),
                    ),
                ),
                table_block(
                    [P('수정 위치', 'Where to Update'), P('바꿀 설정값', 'Settings to Change')],
                    [
                        [P('1. Render (서버)', '1. Render (API)'), P('CLIENT_URL=https://example.com → 재시작', 'Set CLIENT_URL and restart')],
                        [P('2. Vercel (프론트)', '2. Vercel (UI)'), P('VITE_API_BASE_URL=https://api.example.com → 재빌드', 'Set VITE_API_BASE_URL and redeploy')],
                        [P('3. Supabase Auth', '3. Supabase Auth'), P('Site URL · Redirect URLs(/auth/callback)', 'Update Site URL & Redirect URLs')],
                        [P('4. Google·네이버 OAuth', '4. OAuth Consoles'), P('승인된 출처·리다이렉트 URI에 새 도메인 추가', 'Add new domain to authorized URIs')],
                    ],
                ),
            ],
            [
                code_block(
                    P('Express (Render) · 프록시 신뢰 및 명시적 출처 CORS', 'Express (Render) · trust proxy and explicit CORS origin'),
                    "app.set('trust proxy', 1);\n\napp.use(\n  cors({\n    origin: process.env.CLIENT_URL,\n    credentials: true\n  })\n);",
                    'javascript',
                    58,
                ),
                note_block(P('최종 점검 순서: /health 200 확인 → 목록 API 호출 → 로그인·복귀(/auth/callback) → 새로고침 유지 확인',
                             'Final check: /health 200 → list API → login & /auth/callback → refresh persistence')),
            ],
        ],
        sources=['https://supabase.com/docs/guides/auth/redirect-urls'],
    ),
]
