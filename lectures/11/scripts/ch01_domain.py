"""Chapter 01: Buying a domain and connecting a deployed web service."""

from dsl import (
    P,
    concept,
    concepts_block,
    figure_block,
    note_block,
    slide,
    table_block,
)

SLIDES = [
    slide(
        'domain-concept',
        P('도메인 (Domain)의 이해', 'Domain Names'),
        P('숫자 IP 주소 대신 사람이 읽고 기억하기 쉽게 붙인 내 서비스의 고유 주소', 'A domain name gives users a memorable way to reach your site'),
        'visual',
        [
            [
                concepts_block(
                    concept(
                        P('도메인 - 서버의 숫자 IP 주소를 대신하는 사람용 웹사이트 이름',
                          'Domain name - a human-readable name such as foodmap.kr'),
                        P('컴퓨터는 76.76.21.21 같은 숫자 IP로 통신하지만, 사용자는 foodmap.kr 같은 문자로 접속',
                          'DNS looks up the IP address associated with the name'),
                    ),
                    concept(
                        P('도메인 연결의 장점 - 기억하기 쉽고 오래 쓸 수 있는 주소',
                          'Custom domain - a stable address for your site'),
                        P('서비스 이름을 담은 주소는 방문자가 기억하고 공유하기 쉬움',
                          'Visitors can easily remember and share an address that includes the service name'),
                        P('호스팅을 옮겨도 페이지 주소를 유지하면, 기존 홍보 링크와 검색 결과를 통해 계속 방문 가능',
                          'Keep page URLs the same when switching hosts so existing links still work'),
                    ),
                )
            ],
            [
                figure_block(
                    'assets/domain-concept.jpg',
                    P('도메인 이름 foodmap.kr이 서버 IP 주소 76.76.21.21에 연결되는 개념도',
                      'Diagram showing the domain foodmap.kr mapping to server IP 76.76.21.21'),
                )
            ],
        ],
        sources=['https://vercel.com/docs/domains'],
    ),
    slide(
        'dns-server-concept',
        P('DNS 조회', 'DNS Resolution'),
        P('브라우저가 웹 서버에 연결하기 전에 도메인 이름으로 IP 주소를 찾는 과정', 'How a browser finds an IP address for a domain name before connecting'),
        'visual',
        [
            [
                concepts_block(
                    concept(
                        P('DNS 리졸버 - 도메인 이름의 DNS 레코드를 조회하는 서버',
                          'DNS resolver - a service that looks up DNS records for a domain name'),
                        P('저장된 조회 결과가 있으면 캐시에서 응답',
                          'Returns a cached answer when one is available'),
                        P('캐시에 없으면 도메인의 DNS 레코드를 관리하는 서버에 조회',
                          'Queries authoritative DNS servers when it needs a fresh answer'),
                    ),
                )
            ],
            [
                figure_block(
                    'assets/dns-resolution.jpg',
                    P('브라우저가 DNS 리졸버로 foodmap.kr의 IP를 조회해 웹 서버로 연결하는 개념도',
                      'Browser resolves foodmap.kr through a DNS resolver, then connects to the web server'),
                    P('브라우저가 DNS 조회로 받은 IP 주소로 웹 서버에 연결',
                      'The browser connects to the web server at the IP address returned by DNS'),
                )
            ],
        ],
        sources=['https://developers.cloudflare.com/dns/', 'https://www.rfc-editor.org/rfc/rfc9499.html'],
    ),
    slide(
        'web-hosting-concept',
        P('웹 호스팅(Web Hosting)', 'Web Hosting'),
        P('웹사이트의 파일과 프로그램을 인터넷에서 이용할 수 있게 하는 서비스', 'A service that makes website files and applications available on the internet'),
        'visual',
        [
            [
                concepts_block(
                    concept(
                        P('화면 파일 제공 - 브라우저에 웹페이지를 구성하는 파일 전달',
                          'Serve frontend files - deliver the files the browser needs to display a page'),
                        P('브라우저는 받은 HTML·CSS·JavaScript와 이미지로 화면을 표시',
                          'The browser uses the HTML, CSS, JavaScript, and images it receives to display the page'),
                    ),
                    concept(
                        P('서버 코드 실행 - 브라우저의 요청을 처리하고 결과 반환',
                          'Run server code - process browser requests and return results'),
                        P('로그인이나 데이터 조회·저장은 서버에서 처리',
                          'The server handles sign-in and reads or saves data'),
                    ),
                    concept(
                        P('호스팅 서비스 - 배포 대상별 활용 사례', 'Hosting services - examples by deployment type'),
                        P('GitHub Pages - 정적 웹사이트 공개', 'GitHub Pages - publish static websites'),
                        P('Vercel - React 프론트엔드 배포', 'Vercel - deploy React frontends'),
                        P('Render - Express 웹 서버와 API 배포', 'Render - deploy Express web servers and APIs'),
                    ),
                )
            ],
            [
                figure_block(
                    'assets/web-hosting.jpg',
                    P('Vercel 프론트엔드 호스팅과 Render 백엔드 호스팅이 사용자 기기에 응답하는 개념도',
                      'Diagram showing Vercel frontend hosting and Render backend hosting serving user devices'),
                )
            ],
        ],
        sources=[
            'https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages',
            'https://vercel.com/docs/frameworks/frontend/vite',
            'https://render.com/docs/web-services',
            'https://render.com/docs/free',
        ],
    ),
    slide(
        'dns-record-types',
        P('DNS 설정 데이터', 'DNS Records'),
        P('내 도메인으로 웹사이트에 접속할 수 있도록 DNS 관리 화면에서 연결 대상을 설정',
          'Use the DNS settings to connect your domain to the service that hosts your website'),
        'visual',
        [
            [
                concepts_block(
                    concept(
                        P('이름(Name) - 설정을 적용할 주소', 'Name - the domain name the record applies to'),
                        P('루트 도메인은 기본 주소. example.com은 보통 @로 입력',
                          'For the apex domain (example.com), most DNS dashboards use @'),
                        P('서브도메인은 기본 주소 앞에 이름을 붙인 주소. www.example.com은 보통 www로 입력',
                          'For a subdomain such as www.example.com, usually enter www'),
                    ),
                    concept(
                        P('유형(Type)과 값(Value) - 정보의 종류와 실제 입력 내용',
                          'Type and value - the kind of information and the value to enter'),
                        P('호스팅의 도메인 연결 화면에서 유형과 값을 확인하고, 구입처나 별도 DNS 업체의 관리 화면에 입력',
                          'Get the type and value from your web host, then enter them at your registrar or DNS provider'),
                    ),
                ),
            ],
            [
                table_block(
                    [P('유형(Type)', 'Type'), P('값(Value)과 쓰임', 'Value and purpose')],
                    [
                        [P('A', 'A'), P('IPv4 주소로 서버에 연결', 'Maps a name to an IPv4 address')],
                        [P('AAAA', 'AAAA'), P('IPv6 주소로 서버에 연결', 'Maps a name to an IPv6 address')],
                        [P('CNAME', 'CNAME'), P('호스팅에서 지정한 도메인 이름으로 연결', 'Creates an alias for another domain name')],
                        [P('TXT', 'TXT'), P('확인용 문자열을 넣어 도메인 사용 권한을 증명', 'Stores text, often used for domain verification')],
                    ],
                ),
                note_block(P('루트(@)에는 일반 CNAME을 사용할 수 없음. 서비스의 루트 도메인 연결 안내 확인',
                             'A standard CNAME cannot be used at the zone apex (@). Follow your host’s apex-domain instructions')),
                note_block(P('TTL - 조회 결과의 재사용 시간(초). 이 시간 동안 변경 전 주소가 보일 수 있음',
                             'TTL - how long a resolver can cache a record, in seconds. A cached address may remain until its TTL expires')),
            ],
        ],
        sources=[
            'https://developers.cloudflare.com/dns/manage-dns-records/',
            'https://developers.cloudflare.com/dns/manage-dns-records/reference/dns-record-types/',
            'https://developers.cloudflare.com/dns/manage-dns-records/how-to/create-zone-apex/',
        ],
    ),
    slide(
        'https-for-search',
        P('도메인 연결 후 HTTPS 접속 확인', 'Check HTTPS on Your Custom Domain'),
        P('검색에 공개할 페이지는 HTTPS 주소 사용',
          'Use HTTPS as the public address of pages you want people to find in search'),
        'split',
        [
            [
                concepts_block(
                    concept(
                        P('HTTPS - 브라우저와 웹사이트 사이의 통신을 암호화하는 방식',
                          'HTTPS - encrypted communication between the browser and website'),
                        P('Vercel은 DNS 설정을 확인한 뒤 HTTPS 인증서를 자동 발급',
                          'Vercel automatically provisions a TLS certificate after DNS verification'),
                    ),
                    concept(
                        P('검색용 대표 주소 - 중복되거나 매우 유사한 페이지를 대표하는 주소',
                          'Canonical URL - the representative URL for duplicate or near-duplicate pages'),
                        P('Google은 HTTP와 HTTPS가 모두 있으면 같은 페이지의 HTTPS 주소를 우선 고려',
                          'Google generally prefers the HTTPS version when both URLs show the same page'),
                        P('검색 결과에 표시되려면 검색 엔진이 공개 페이지의 내용을 읽고 검색 목록에 저장해야 함',
                          'To appear in results, a public page must be readable by the search engine and included in its index'),
                    ),
                ),
            ],
            [
                table_block(
                    [P('브라우저에 입력', 'Enter in the browser'), P('확인할 결과', 'Expected result')],
                    [
                        [P('https://example.com', 'https://example.com'),
                         P('인증서 경고 없이 페이지 열림', 'The public page opens without a certificate warning')],
                        [P('http://example.com', 'http://example.com'),
                         P('HTTPS 주소로 자동 이동', 'The HTTP request redirects to https://example.com')],
                    ],
                ),
            ],
        ],
        sources=[
            'https://vercel.com/docs/domains/set-up-custom-domain',
            'https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls#prefer-https-over-http-for-canonical-urls',
            'https://developers.google.com/search/docs/essentials/technical',
        ],
        note='6번에서 정한 도메인으로 공개 웹페이지에 HTTPS 접속이 되는지 확인하는 단계. '
             '예시 주소는 참가자의 실제 도메인으로 바꿔 확인하고, 이후 검색 등록 실습에서 확인한 HTTPS 주소를 사용. '
             'HTTPS는 Google의 대표 URL 선택에 영향을 주는 신호이며 색인·노출에는 별도의 기술 조건과 판단이 적용됨.',
    ),
    slide(
        'domain-registrars',
        P('국내외 도메인 구입 서비스', 'Where to Register a Domain'),
        P('원하는 주소의 등록 가능 여부와 첫해 등록비·갱신비 비교',
          'Check name availability and compare first-year and renewal prices'),
        'single',
        [
            [
                {
                    'kind': 'resource-registrars',
                    'head': [P('구입 서비스', 'Registration service'), P('특징', 'What to know')],
                    'rows': [
                        (P('가비아 · 국내', 'Gabia · South Korea'),
                         'assets/gabia-logo.svg', 'https://domain.gabia.com/',
                         P('.kr·.co.kr·.com 등록과 DNS 레코드 관리',
                           'Registers .kr, .co.kr, and .com domains and provides DNS management')),
                        (P('카페24 · 국내', 'Cafe24 · South Korea'),
                         'assets/cafe24-logo.svg', 'https://hosting.cafe24.com/?controller=new_domain_search',
                         P('.kr·.com 등록과 카페24 쇼핑몰·호스팅 연결',
                           'Registers .kr and .com domains and connects them to Cafe24 stores and hosting')),
                        (P('GoDaddy · 해외', 'GoDaddy · Global'),
                         'assets/godaddy-logo.svg', 'https://www.godaddy.com/domains',
                         P('.com 등 다양한 끝자리의 도메인 등록·기관 이전',
                           'Registration and transfers for .com and many other extensions')),
                        (P('Amazon Route 53 · 해외', 'Amazon Route 53 · Global'),
                         'assets/route-53.svg', 'https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/domain-register.html',
                         P('AWS 콘솔에서 도메인 등록과 DNS 레코드 관리',
                           'Domain registration and DNS record management in the AWS Console')),
                        (P('Google Cloud Domains · 해외', 'Google Cloud Domains · Global'),
                         'assets/cloud-domains.svg', 'https://docs.cloud.google.com/domains/docs/buy-register-domain',
                         P('Google Cloud 콘솔에서 구입, Squarespace Domains에서 등록',
                           'Purchase in the Google Cloud console, registration by Squarespace Domains')),
                        (P('Azure App Service Domains · 해외', 'Azure App Service Domains · Global'),
                         'assets/azure-app-service-domains.svg', 'https://learn.microsoft.com/en-us/azure/app-service/manage-custom-dns-buy-domain',
                         P('Azure 포털에서 구입, GoDaddy에서 등록, Azure DNS로 관리',
                           'Purchase in the Azure portal, registration by GoDaddy, DNS hosting by Azure DNS')),
                    ],
                },
            ],
        ],
        sources=[
            'https://domain.gabia.com/',
            'https://company.gabia.com/introduce/ci',
            'https://hosting.cafe24.com/?controller=new_domain_search',
            'https://help.cafe24.com/docs/console/console/domain-setup/',
            'https://www.godaddy.com/domains',
            'https://investors.godaddy.net/investor-relations/overview/default.aspx',
            'https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/domain-register.html',
            'https://aws.amazon.com/architecture/icons/',
            'https://docs.cloud.google.com/domains/docs/buy-register-domain',
            'https://docs.cloud.google.com/domains/docs/faq',
            'https://cloud.google.com/icons',
            'https://learn.microsoft.com/en-us/azure/app-service/manage-custom-dns-buy-domain',
            'https://learn.microsoft.com/en-us/azure/architecture/icons/',
            'https://commons.wikimedia.org/wiki/File:GoDaddy_logo.svg',
        ],
        note='국내외 도메인 구입 서비스를 비교. Cloud Domains와 Azure App Service Domains는 구입 서비스와 등록기관이 다름. '
             '가비아 로고는 공식 CI 페이지, 카페24 로고는 공식 도메인 검색 페이지에서 가져옴. '
             'GoDaddy 로고는 Wikimedia Commons 사본, 클라우드 서비스 아이콘은 각 제공사의 공식 아이콘 패키지 사용.',
    ),
    slide(
        'domain-registration-trends',
        P('도메인 끝자리의 등록 동향과 용도', 'Domain Extension Trends and Uses'),
        P('2026년 9월 말 기준 전 세계 도메인 4억 1,160만 건',
          '411.6 million registered domains worldwide at the end of September 2026'),
        'single',
        [
            [
                table_block(
                    [P('구분', 'Category'), P('끝자리', 'Extensions'),
                     P('등록 동향·용도·자격', 'Trends, uses, and eligibility')],
                    [
                        [P('오랫동안 많이 쓰인 도메인', 'Established domains'),
                         P('.com · .net · .org', '.com · .net · .org'),
                         P('일반 도메인 1~3위 · .com은 1억 6,980만 건(세계 약 41%). 각각 기업·네트워크·비영리단체에 흔히 쓰이며 누구나 등록 가능',
                           'Top three generic top-level domains (gTLDs) · .com has 169.8M (41% worldwide). Common uses include business, networks, and nonprofits, respectively. Open to anyone.')],
                        [P('최근 인기 일반 도메인', 'Popular newer domains'),
                         P('.xyz · .top · .shop · .online · .store', '.xyz · .top · .shop · .online · .store'),
                         P('모두 일반 도메인 상위 10위권 · 신규 일반 도메인 전체 5,660만 건, 전년 동기 대비 32% 증가',
                           'All rank among the top 10 gTLDs by registrations. New gTLDs total 56.6 million, up 32% year over year.')],
                        [P('최근 수요 증가', 'Growing demand'),
                         P('.ai (앵귈라)', '.ai (Anguilla)'),
                         P('AI 분야 수요로 2026년 1월 등록 100만 건 돌파',
                           'Passed 1 million registrations in Jan 2026 amid demand from the AI sector')],
                        [P('한국 국가 도메인', 'South Korea'),
                         P('.kr 계열 전체', 'All .kr domains'),
                         P('112만 7,456건 · 2026년 10월 말', '1,127,456 registrations · end of Oct 2026')],
                        [P('정부기관', 'Government'),
                         P('.go.kr · .gov', '.go.kr · .gov'),
                         P('.go.kr은 한국 행정·입법·사법기관, .gov는 자격을 갖춘 미국 정부기관',
                           '.go.kr for Korean government bodies · .gov for eligible U.S. government organizations')],
                        [P('대학·대학원', 'Higher education'),
                         P('.ac.kr · .edu', '.ac.kr · .edu'),
                         P('.ac.kr은 한국 대학·대학원, .edu 신규 등록은 기관 인증을 받은 미국 고등교육기관',
                           '.ac.kr for Korean universities and graduate schools · New .edu names for accredited U.S. postsecondary institutions')],
                        [P('군·국방 기관', 'Military and defense'), P('.mil.kr · .mil', '.mil.kr · .mil'),
                         P('.mil.kr은 한국 국방조직, .mil은 미국 국방부 소속 기관',
                           '.mil.kr for Korean defense bodies · .mil for U.S. DoD components')],
                        [P('비영리단체', 'Nonprofits'), P('.or.kr', '.or.kr'),
                         P('한국 비영리 법인·단체에 등록 자격 부여', 'Registration limited to Korean nonprofit organizations')],
                    ],
                ),
            ],
        ],
        sources=[
            'https://www.dnib.com/articles/the-domain-name-industry-brief-q3-2026',
            'https://nic.or.kr/jsp/eng/domain/kr/statistics.jsp',
            'https://caribbean.eclac.org/node/5186',
            'https://www.nic.or.kr/jsp/infoboard/law/domManRule.jsp',
            'https://www.nic.or.kr/jsp/resources/domainInfo/domainInfo.jsp',
            'https://get.gov/domains/',
            'https://domainlogin.educause.edu/legal/eligibility.print',
            'https://www.esd.whs.mil/portals/54/documents/dd/issuances/DODi/841001p.pdf',
            'https://pir.org/for-orgs/faq/',
            'https://www1.verisign.com/resources/find-a-registrar/',
        ],
        note='일반 도메인 순위와 전체 등록 규모는 DNIB의 2026년 3분기 말 기준. '
             '신규 일반 도메인 5,660만 건과 전년 동기 대비 32% 증가는 표에 열거한 사례를 포함한 전체 통계. '
             '.ai 100만 건은 앵귈라 정부의 2026년 1월 발표 기준. '
             '.go.kr·.ac.kr·.mil.kr·.or.kr은 .kr 아래에서 등록하는 3단계 주소 유형.',
    ),
]
