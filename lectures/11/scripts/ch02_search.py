"""Chapter 02: Search discovery and measurement using a FoodMap detail page."""

from dsl import (
    P,
    code_block,
    concept,
    concepts_block,
    flow_block,
    note_block,
    row_block,
    slide,
    table_block,
)


SLIDES = [
    slide(
        'seo-aeo-geo-concept',
        P('검색 결과가 만들어지는 과정', 'How Search Engines Find and Serve Results'),
        P('아주대 정문 근처 국밥집을 찾는 검색 사례', 'A search for gukbap restaurants near Ajou University’s main gate'),
        'single',
        [
            [
                flow_block([
                    (P('수집', 'Crawling'),
                     P('웹 크롤러는 웹 페이지를 자동으로 찾아 내용을 가져오는 프로그램',
                       'A web crawler discovers URLs and fetches page content')),
                    (P('색인', 'Indexing'),
                     P('검색엔진이 내용을 분석해 검색 목록에 저장', 'The search engine analyzes and stores the page in its index')),
                    (P('결과 표시', 'Serving search results'),
                     P('검색어에 맞는 페이지를 골라 결과에 표시', 'The search engine shows pages relevant to the query')),
                ]),
                table_block(
                    [P('검색 최적화 관점', 'Optimization focus'), P('가상 검색 화면', 'Search visibility examples'),
                     P('페이지에 준비할 내용', 'What the page provides')],
                    [
                        [P('검색 결과 노출 (SEO)', 'Visibility in search results (SEO)'),
                         P('아주 국밥 | FoodMap', 'Ajou Gukbap | FoodMap'),
                         P('가게별 제목과 읽을 수 있는 본문', 'A distinct title and readable content for each restaurant')],
                        [P('질문에 바로 답하기 (AEO)', 'Direct answer (AEO)'),
                         P('아주 국밥의 위치 · 수원시 영통구 예시로 10',
                           'Ajou Gukbap address · 10 Yesi-ro, Yeongtong-gu, Suwon'),
                         P('질문에 답하는 이름·주소 등 구체적인 사실', 'Specific facts that answer a question, such as name and address')],
                        [P('AI 답변의 출처 (GEO)', 'Source in an AI answer (GEO)'),
                         P('정문 근처 식당을 요약하고 FoodMap 상세 페이지를 출처로 표시',
                           'A summary of nearby restaurants with a link to the FoodMap detail page'),
                         P('답변의 근거로 확인할 수 있는 공개 정보', 'Public information that readers can check against the answer')],
                    ],
                ),
            ],
        ],
        sources=[
            'https://developers.google.com/search/docs/fundamentals/how-search-works',
            'https://developers.google.com/search/docs/fundamentals/ai-optimization-guide',
        ],
        note='수집·색인은 2주차 검색엔진 처리 복습. 아주 국밥과 주소는 가상 데이터. '
             '표는 같은 주제를 보여주는 세 가지 화면 예시이며 실제 노출 결과나 서비스별 고정 분류를 뜻하지 않음.',
    ),
    slide(
        'guide-seo-meta-crawl',
        P('웹 크롤러가 받는 초기 HTML', 'The Initial HTML Web Crawlers Receive'),
        P('서버의 첫 응답에 담긴 제목과 본문은 웹 크롤러가 자바스크립트 실행 없이 읽을 수 있음',
          'Web crawlers can read the title and content in the initial HTML response without running JavaScript'),
        'split',
        [
            [
                concepts_block(
                    concept(
                        P('기존 FoodMap - 공통 제목과 비어 있는 본문 영역을 먼저 응답',
                          'Existing FoodMap - a shared title and an empty content container in the initial HTML'),
                        P('브라우저가 /#/restaurant/… 경로를 처리하고 가게 데이터를 가져와 화면에 표시',
                          'The browser handles /#/restaurant/… and fetches the restaurant data to display it'),
                    ),
                ),
                code_block(
                    P('기존 FoodMap · index.html 발췌', 'Existing FoodMap · index.html excerpt'),
                    '<title>Ajou Campus Foodmap - 우리 학교 맛집 지도</title>\n<div id="root"></div>',
                    'html',
                    56,
                ),
                note_block(
                    P('데이터를 받은 뒤의 가상 화면 · 아주 국밥 · 경기도 수원시 영통구 예시로 10',
                      'Illustrative screen after loading · Ajou Gukbap · 10 Yesi-ro, Yeongtong-gu, Suwon, Gyeonggi-do'),
                ),
            ],
            [
                concepts_block(
                    concept(
                        P('개선한 상세 페이지 - 가게별 제목과 본문을 첫 응답에 포함',
                          'Improved detail page - a restaurant-specific title and content in the initial HTML'),
                        P('목록의 링크를 따라가면 가게 한 곳의 공개 상세 주소에 도착',
                          'The listing links to a dedicated public URL for each restaurant'),
                    ),
                ),
                code_block(
                    P('개선 예시 · /restaurant-demo.html 응답 발췌', 'Example improvement · /restaurant-demo.html response excerpt'),
                    P(
                        '<title>아주 국밥 | FoodMap</title>\n<h1>아주 국밥</h1>\n<p>경기도 수원시 영통구 예시로 10</p>',
                        '<title>Ajou Gukbap | FoodMap</title>\n<h1>Ajou Gukbap</h1>\n<p>10 Yesi-ro, Yeongtong-gu, Suwon, Gyeonggi-do</p>',
                    ),
                    'html',
                    56,
                ),
            ],
        ],
        intro=concepts_block(
            concept(
                P('웹 크롤러 - 웹 페이지를 자동으로 찾아 내용을 수집하는 프로그램',
                  'Web crawler - a program that automatically finds web pages and fetches their content'),
                P('이미 알고 있는 페이지의 링크에서 새로 방문할 주소를 발견',
                  'Finds new URLs by following links on known pages'),
                P('발견한 주소로 HTTP 요청을 보내고 응답 HTML에서 제목·본문·링크를 읽음',
                  'Sends an HTTP request to the URL and reads titles, content, and links from the returned HTML'),
            ),
        ),
        sources=[
            'https://developers.google.com/search/docs/fundamentals/how-search-works',
            'https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics',
            'https://developers.google.com/search/docs/crawling-indexing/url-structure',
            'https://developers.google.com/search/docs/appearance/title-link',
        ],
        note='왼쪽은 8주차 FoodMap 클라이언트 index.html의 발췌. App.jsx는 HashRouter를 사용하고 '
             'DetailPage.jsx는 식당 API 응답을 받아 화면을 구성함. 오른쪽은 별도 공개 HTML로 구현하는 학습용 설계 예시. '
             '공개 HTML에 제공하는 제목은 Google 검색 제목의 후보이며, 최종 제목은 검색엔진이 정함.',
    ),
    slide(
        'guide-google-naver-index',
        P('검색엔진을 위한 사이트 안내 파일', 'Files That Guide Search Crawlers'),
        P('robots.txt는 크롤러의 방문 규칙을 정하고, sitemap.xml은 공개 페이지 주소를 알려줌',
          'robots.txt sets crawl rules, and sitemap.xml lists public page URLs.'),
        'split',
        [
            [
                concepts_block(
                    concept(P('robots.txt - 웹 크롤러의 방문 경로 규칙',
                              'robots.txt - rules for which paths crawlers may visit'),
                            P('Googlebot과 네이버 Yeti는 도메인 루트의 일반 텍스트 파일에서 수집 허용·제한 경로를 확인',
                              'Googlebot and Naver Yeti read the plain-text file at the domain root for crawl rules'),
                            P('User-agent: *는 전용 그룹이 없는 크롤러 대상 · Disallow: /preview/는 해당 경로의 수집을 제한하는 규칙',
                              'User-agent: * applies when there is no more specific group · Disallow: /preview/ tells crawlers to skip URLs under that path'),
                            P('Sitemap에는 사이트맵의 전체 URL을 기록',
                              'Sitemap gives crawlers the full URL of the sitemap')),
                ),
                code_block(
                    P('Vite public/robots.txt → 도메인 루트의 /robots.txt',
                      'Vite public/robots.txt → /robots.txt at the domain root'),
                    'User-agent: *\nDisallow: /preview/\n\nSitemap: https://foodmap.example.com/sitemap.xml',
                    'text',
                ),
            ],
            [
                concepts_block(
                    concept(P('sitemap.xml - 검색엔진에 알릴 공개 주소 목록',
                              'sitemap.xml - a list of public URLs for search engines'),
                            P('XML의 <urlset> 안에 페이지별 <url>을 추가 · <loc>에는 HTTPS를 포함한 전체 주소',
                              'Add one <url> per page inside the XML <urlset> · put its full HTTPS URL in <loc>'),
                            P('Google은 주소 발견에 활용 · 네이버는 제출된 사이트맵을 주기적으로 다시 읽음',
                              'Google uses it to discover URLs · Naver revisits submitted sitemaps regularly'),
                            P('사이트맵 제출 후 실제 색인 상태는 별도 확인',
                              'After submission, check indexing status separately')),
                ),
                code_block(
                    P('Vite public/sitemap.xml → 도메인 루트의 /sitemap.xml',
                      'Vite public/sitemap.xml → /sitemap.xml at the domain root'),
                    '<?xml version="1.0" encoding="UTF-8"?>\n'
                    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
                    '  <url>\n'
                    '    <loc>https://foodmap.example.com/restaurant-demo.html</loc>\n'
                    '  </url>\n'
                    '</urlset>',
                    'text',
                ),
            ],
        ],
        intro=row_block(
            [dict(
                kind='resource-link',
                label=P('Google Search Console', 'Google Search Console'),
                url='https://search.google.com/search-console/about',
                detail=P('소유권 확인 → Sitemaps 제출 → URL 검사',
                         'Verify ownership → submit in Sitemaps → use URL Inspection'),
            )],
            [dict(
                kind='resource-link',
                label=P('네이버 서치어드바이저', 'Naver Search Advisor'),
                url='https://searchadvisor.naver.com/',
                detail=P('소유권 확인 → 요청 › 사이트맵 제출 → 웹페이지 수집 요청',
                         'Verify ownership → Request › Submit Sitemap → request URL crawling'),
            )],
        ),
        sources=[
            'https://vite.dev/guide/assets.html#the-public-directory',
            'https://developers.google.com/crawling/docs/robots-txt/robots-txt-spec',
            'https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap',
            'https://support.google.com/webmasters/answer/9008080',
            'https://support.google.com/webmasters/answer/7451001',
            'https://support.google.com/webmasters/answer/9012289',
            'https://searchadvisor.naver.com/guide/faq-start-register',
            'https://searchadvisor.naver.com/guide/seo-basic-robots',
            'https://searchadvisor.naver.com/guide/request-feed',
            'https://searchadvisor.naver.com/guide/request-crawl',
        ],
        note='foodmap.example.com은 예시 호스트. 두 파일의 URL을 실제 배포 도메인으로 바꿔 시연. '
             'robots.txt는 도메인 루트에 필수 배치, 사이트 전체를 다루는 sitemap.xml은 루트 배치 권장. '
             'Google은 robots.txt의 Sitemap 줄이나 Search Console 제출로 파일을 발견할 수 있으며 제출은 수집·색인을 보장하지 않음. '
             '네이버는 Yeti가 robots.txt 규칙을 따르고 제출된 사이트맵을 콘텐츠 피드로 재방문한다고 설명. '
             '파일 작성·소유권 확인·수집 상태 점검 절차는 materials/ch02-search-and-analytics.md 참조.',
    ),
    slide(
        'aeo-jsonld-guide',
        P('웹페이지의 구조화 데이터', 'Structured Data for a Web Page'),
        P('JSON-LD로 화면의 이름과 주소를 항목별로 표현해 검색엔진에 전달',
          'JSON-LD labels the visible name and address so search engines can interpret them'),
        'split',
        [
            [
                concepts_block(
                    concept(
                        P('구조화 데이터 - 화면의 사실을 항목별로 설명하는 데이터',
                          'Structured data - labeled facts about the page content'),
                    ),
                    concept(
                        P('@context - JSON-LD 용어의 해석 기준',
                          '@context - how a JSON-LD processor interprets terms'),
                        P('https://schema.org를 지정하면 name과 address를 Schema.org의 정의로 해석',
                          'https://schema.org defines terms like name and address'),
                        P('주소 객체 안의 streetAddress 등에도 같은 기준 적용',
                          'The same vocabulary applies inside the address object'),
                    ),
                    concept(
                        P('@type - 설명하는 대상의 유형',
                          '@type - the type of thing being described'),
                        P('Restaurant은 식당, PostalAddress는 주소를 나타내는 유형',
                          'Restaurant for the business · PostalAddress for its address'),
                    ),
                ),
                table_block(
                    [P('화면 정보와 JSON-LD 속성', 'Visible field and property'), P('예시 값', 'Example value')],
                    [
                        [P('가게 이름 · name', 'Name · name'), P('아주 국밥', 'Ajou Gukbap')],
                        [P('가게 주소 · address', 'Address · address'),
                         P('경기도 수원시 영통구 예시로 10', '10 Yesi-ro, Yeongtong-gu, Suwon, Gyeonggi-do')],
                    ],
                ),
            ],
            [
                code_block(
                    P('restaurant-demo.html · JSON-LD', 'restaurant-demo.html · JSON-LD'),
                    P(
                        """<script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    "name": "아주 국밥",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "영통구 예시로 10",
      "addressLocality": "수원시",
      "addressRegion": "경기도",
      "addressCountry": "KR"
    }
  }
</script>""",
                        """<script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    "name": "Ajou Gukbap",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "10 Yesi-ro, Yeongtong-gu",
      "addressLocality": "Suwon",
      "addressRegion": "Gyeonggi-do",
      "addressCountry": "KR"
    }
  }
</script>""",
                    ),
                    'html',
                    56,
                ),
                dict(
                    kind='resource-link',
                    label=P('Google 리치 결과 테스트', 'Google Rich Results Test'),
                    url='https://search.google.com/test/rich-results',
                    detail=P(
                        '리치 결과는 이미지나 별점이 더해진 검색 결과. 공개 URL이나 JSON-LD <script> 블록으로 감지된 항목과 오류·경고를 확인. '
                        '‘유효한 항목’은 Google이 데이터를 읽었고 필수 정보 누락 등 표시를 막는 오류를 찾지 못했다는 뜻. '
                        'Google은 이 데이터로 검색 결과에 정보를 더할 수 있으며 실제 표시는 검색어 등에 따라 달라짐',
                        'Rich results add details like images or ratings. Test a public URL or the full JSON-LD <script> block for detected items, '
                        'errors, and warnings. A valid item means Google read the data and found no blocking errors, such as missing required fields. '
                        'Valid markup can make a page eligible for rich results. Display varies by query and other factors.',
                    ),
                ),
            ],
        ],
        sources=[
            'https://www.w3.org/TR/json-ld11/#the-context',
            'https://schema.org/Restaurant',
            'https://schema.org/PostalAddress',
            'https://support.google.com/webmasters/answer/7445569?hl=ko',
            'https://developers.google.com/search/docs/appearance/structured-data/local-business',
            'https://developers.google.com/search/docs/appearance/structured-data/sd-policies',
        ],
        note='실습에 가상 가게와 주소를 사용. 운영 페이지에서는 화면에 표시된 실제 가게 정보를 입력. '
             'Google이 생성하는 결과 유형은 검색 서비스 정책과 검색어에 따라 결정.',
    ),
    slide(
        'geo-crawlers-llmstxt-guide',
        P('답변 엔진과 생성형 AI 검색 최적화', 'Optimizing for Answer Engines and AI Search'),
        P('질문에 바로 답하고, AI가 답변의 근거로 삼을 수 있는 공개 페이지 구성',
          'Build public pages that answer questions directly and can support AI-generated answers'),
        'visual',
        [
            [
                concepts_block(
                    concept(
                        P('AEO - 질문에 대한 직접 답변을 찾기 쉽게 구성',
                          'AEO - make direct answers easy to find'),
                        P('Answer Engine Optimization · 사용자가 묻는 질문에 본문에서 핵심 사실을 먼저 제시',
                          'Answer Engine Optimization · Lead with the fact that answers a user’s question'),
                        P('FoodMap · “아주 국밥은 어디에 있나요?”에 가게명과 주소로 바로 답변',
                          'FoodMap · Answer “Where is Ajou Gukbap?” with its name and street address'),
                    ),
                    concept(
                        P('GEO - 생성형 AI 답변의 근거로 쓰이기 쉽게 구성',
                          'GEO - make content useful as a source for generated answers'),
                        P('Generative Engine Optimization · 구체적인 사실과 확인 근거를 같은 공개 페이지에 제공',
                          'Generative Engine Optimization · Publish specific facts and their evidence on the same public page'),
                        P('FoodMap · 직접 확인한 정문 도보 경로와 확인 날짜를 상세 주소에서 제공',
                          'FoodMap · Publish a verified walking route from the main gate and the date checked'),
                    ),
                ),
            ],
            [
                flow_block([
                    (P('공개 상세 주소 만들기', 'Create a public detail URL'),
                     P('가게별 HTTPS 주소 · 목록에서 링크 · 첫 HTML 응답에 핵심 정보',
                       'Give each restaurant an HTTPS URL, link it from the list, and include key facts in the initial HTML')),
                    (P('검색 서비스의 접근 확인', 'Check access for search services'),
                     P('Google · 색인, 검색 결과 설명(스니펫), AI 검색 포함 설정 확인\nChatGPT 검색 · OAI-SearchBot 접근 허용',
                       'Google · Check indexing, snippet eligibility, and the Search generative AI control\nChatGPT Search · Allow OAI-SearchBot')),
                    (P('검색 결과와 유입 점검', 'Check search results and visits'),
                     P('대표 질문으로 내 페이지의 출처 링크 확인 · Search Console에서 Google AI 검색 노출, 방문 분석 도구에서 실제 유입 확인',
                       'Check source links for sample queries, impressions in Generative AI performance report (Search), and referral traffic in analytics')),
                ]),
                note_block(
                    P('수집이 가능해도 실제 답변과 출처는 검색 서비스가 질문에 따라 선택',
                      'Search services choose answers and sources for each query after gaining access'),
                ),
            ],
        ],
        sources=[
            'https://developers.google.com/search/docs/fundamentals/ai-optimization-guide',
            'https://developers.google.com/search/docs/fundamentals/gen-ai-attribution-factuality',
            'https://support.google.com/webmasters/answer/16908024?hl=en',
            'https://support.google.com/webmasters/answer/16984139?hl=en',
            'https://developers.openai.com/api/docs/bots',
            'https://arxiv.org/abs/2311.09735',
        ],
        note='AEO와 GEO는 겹치는 실무 용어. 강의에서는 직접 답변에 필요한 사실과 생성형 답변을 뒷받침하는 출처를 중심으로 설명. '
             '아주 국밥은 가상 사례이며 도보 경로는 직접 검증한 경우에만 넣음. '
             '검색과 학습의 robots.txt 설정 예제, llms.txt에 대한 Google 공식 설명, 배포 점검 절차는 보충 자료 참조.',
    ),
    slide(
        'ops-analytics-concept-guide',
        P('검색 유입과 방문 후 행동 분석', 'Analyzing Search Traffic and On-Site Behavior'),
        P('Google 검색에서 얼마나 노출·클릭됐는지, 방문 후 어떤 행동이 기록됐는지 확인',
          'Track how often pages appear and get clicked in Google Search, and what visitors do on the site'),
        'split',
        [
            [
                dict(
                    kind='resource-link',
                    label=P('Google Search Console · 검색 실적', 'Google Search Console · Search results'),
                    url='https://search.google.com/search-console/performance/search-analytics',
                    detail=P('검색 결과 실적 → 기간 설정 → 페이지 탭에서 상세 주소 선택',
                             'Performance → Search results → set the date range → select the detail URL in Pages'),
                ),
                concepts_block(
                    concept(
                        P('노출·클릭 - Google 검색 결과에 보이고 선택된 횟수',
                          'Impressions and clicks - how often a result appears and gets clicked'),
                        P('FoodMap 상세 페이지 가상 집계 · 노출 1,000회 · 클릭 50회',
                          'FoodMap detail page example · 1,000 impressions · 50 clicks'),
                    ),
                    concept(
                        P('클릭률(CTR) - 노출 중 클릭이 차지하는 비율',
                          'Click-through rate (CTR) - clicks as a share of impressions'),
                        P('50 ÷ 1,000 × 100 = 5% · 이전 기간과 비교하고 검색어 탭에서 변화 확인',
                          '50 ÷ 1,000 × 100 = 5% · Compare periods and check changes in the Queries tab'),
                    ),
                ),
            ],
            [
                dict(
                    kind='resource-link',
                    label=P('Google Analytics 4 (GA4) · 방문 행동', 'Google Analytics 4 (GA4) · On-site behavior'),
                    url='https://analytics.google.com/analytics/web/',
                    detail=P('보고서 → 참여 → 페이지 및 화면 / 이벤트',
                             'Reports → Engagement → Pages and screens / Events'),
                ),
                concepts_block(
                    concept(
                        P('페이지 조회 - 방문자가 페이지를 본 횟수',
                          'Views - the number of times visitors viewed a page'),
                        P('페이지 및 화면에서 /restaurant-demo.html의 조회수 확인 · 재조회 포함',
                          'In Pages and screens, check Views for /restaurant-demo.html · Repeat views count'),
                        P('기존 해시 경로는 별도 조회 설정 필요 · 기본 측정 주소에서 # 뒤의 경로 생략',
                          'Hash-based detail routes need extra setup · GA4 omits the fragment from the default page location'),
                    ),
                    concept(
                        P('이벤트 - 사이트에서 기록한 사용자 행동',
                          'Events - recorded interactions on the site'),
                        P('제보가 서버에 등록된 뒤 report_submitted를 전송하도록 구현 · 이벤트 보고서에서 횟수 확인',
                          'Send the custom event report_submitted after the server saves a submission · Check Event count in Events'),
                    ),
                ),
                note_block(
                    P('검색 결과 클릭수와 사이트 조회수는 집계 기준이 달라 수치가 다를 수 있음',
                      'Search clicks and page views may differ because they measure different actions'),
                ),
            ],
        ],
        sources=[
            'https://support.google.com/webmasters/answer/7042828',
            'https://support.google.com/webmasters/answer/7576553?hl=ko',
            'https://support.google.com/analytics/answer/12926732?hl=ko',
            'https://support.google.com/analytics/answer/12926615?hl=ko',
            'https://developers.google.com/analytics/devguides/collection/ga4/events',
            'https://developers.google.com/analytics/devguides/collection/ga4/single-page-applications',
            'https://developers.google.com/analytics/devguides/collection/ga4/views',
        ],
        note='1,000회·50회는 가상 수치. 클릭률은 클릭 ÷ 노출 × 100. '
             'report_submitted는 FoodMap에서 사용할 맞춤 이벤트 이름 예시. 서버가 제보 등록 성공을 응답한 시점에 이벤트를 보내도록 계측. '
             'GA4 전체 조회에는 여러 유입 경로가 포함됨. Google 자연 검색에서 온 방문만 볼 때는 세션 소스/매체를 google / organic으로 제한. '
             'SPA 측정 코드와 개인정보 설정, 성능 측정은 보충 자료에 수록.',
    ),
]
