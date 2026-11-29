"""Chapter 02: Search optimization (SEO, AEO, GEO), indexing, and analytics."""

from dsl import (
    P,
    code_block,
    concept,
    concepts_block,
    flow_block,
    note_block,
    slide,
    table_block,
)

SLIDES = [
    slide(
        'seo-aeo-geo-concept',
        P('SEO · AEO · GEO의 개념과 2026년의 중요성', 'SEO, AEO, and GEO: Why They Matter in 2026'),
        P('링크 클릭 중심 검색에서 직접 답변과 생성형 AI 인용으로 넓어진 서비스 유입', 'How user discovery expanded from blue links to direct answers and AI citations'),
        'single',
        [
            [
                concepts_block(
                    concept(
                        P('발견 최적화의 확장 - 도메인을 열어도 검색·AI가 읽지 못하면 방문자 유입 불가',
                          'Discovery expansion - launching a domain brings no traffic if bots cannot read it'),
                        P('2주차에 배운 시맨틱 HTML·크롤링 위에 메타데이터·구조화 데이터·AI 인용 대응을 추가',
                          'Builds on Week 2 semantic HTML and crawling with metadata, schema, and AI readiness'),
                    ),
                    concept(
                        P('한국 시장의 교차 검색 - ChatGPT·Perplexity로 탐색 후 네이버·웹에서 최종 확인',
                          'Cross-search behavior - discovering via AI search and verifying on Naver or the web'),
                        P('전통 검색(Google·네이버)과 생성형 AI 검색을 함께 준비해야 실제 유입 확보 가능',
                          'Optimizing for both traditional search and AI engines captures full organic traffic'),
                    ),
                ),
                table_block(
                    [P('구분', 'Discipline'), P('대상 시스템', 'Target System'), P('핵심 목표', 'Primary Goal'), P('대표 개선 작업', 'Key Actions')],
                    [
                        [P('SEO', 'SEO'), P('Google · 네이버 검색', 'Google & Naver Search'),
                         P('검색 결과 상위 노출·클릭', 'Rank higher and earn clicks'), P('메타태그 · robots.txt · sitemap · SSR', 'Meta tags, robots.txt, sitemap, SSR')],
                        [P('AEO', 'AEO'), P('리치 결과 · 직답 · 음성', 'Rich results & answer boxes'),
                         P('질문에 바로 답할 사실 제공', 'Supply exact facts for direct answers'), P('Schema.org JSON-LD 구조화 데이터', 'Schema.org JSON-LD markup')],
                        [P('GEO', 'GEO'), P('AI Overviews · ChatGPT · Perplexity', 'AI Overviews, ChatGPT, Perplexity'),
                         P('AI 요약 답변의 근거로 인용', 'Be cited accurately in AI answers'), P('AI 봇 분리 허용 · 명확한 근거 · llms.txt', 'Allow search bots, clear facts, llms.txt')],
                    ],
                ),
            ]
        ],
        sources=['https://developers.google.com/search'],
    ),
    slide(
        'guide-seo-meta-crawl',
        P('따라하기: SEO 기본 설정과 React SPA 대응', 'Guide: SEO Basics and React SPA Adjustments'),
        P('검색 결과 제목·SNS 미리보기·크롤링 파일 설정과 CSR 한계 보완', 'Configuring metadata, crawl files, and handling React CSR limits'),
        'code',
        [
            [
                concepts_block(
                    concept(
                        P('메타데이터와 Open Graph - 검색 결과 문구와 카카오톡·슬랙 공유 카드 결정',
                          'Metadata & Open Graph - controlling search snippets and link preview cards'),
                        P('canonical 태그는 www/비-www·쿼리 파라미터로 인한 중복 URL 평가를 하나로 통합',
                          'Canonical links consolidate duplicate URL variants into one preferred URL'),
                    ),
                    concept(
                        P('React CSR의 검색 한계 - 초기 HTML이 비어 있어 크롤링 지연 및 누락 위험',
                          'React CSR limits - empty initial HTML delays or misses bot rendering'),
                        P('페이지 이동은 onClick 대신 표준 <a href> 사용 · 공개 페이지는 SSR/사전 렌더링 권장',
                          'Use standard <a href> links; consider SSR/prerendering for public pages'),
                    ),
                ),
                note_block(P('public/sitemap.xml로 모든 공개 URL 목록 제공 · 네이버/Bing은 IndexNow로 수정 즉시 알림 가능',
                             'Place sitemap.xml in public/; Naver and Bing also support instant IndexNow pings')),
            ],
            [
                code_block(
                    P('index.html · 기본 SEO 메타태그와 Open Graph 예시', 'index.html · core SEO metadata and Open Graph tags'),
                    '<title>아주대 푸드맵 | 캠퍼스 맛집 지도</title>\n<meta\n  name="description"\n  content="아주대 주변 학생 추천 맛집 위치와 메뉴 정리"\n/>\n<link rel="canonical" href="https://foodmap.example.com/" />\n<meta property="og:title" content="아주대 푸드맵" />\n<meta\n  property="og:image"\n  content="https://foodmap.example.com/og.png"\n/>',
                    'html',
                    64,
                ),
            ],
        ],
        sources=['https://developers.google.com/search'],
    ),
    slide(
        'aeo-jsonld-guide',
        P('따라하기: AEO와 Schema.org JSON-LD 적용', 'Guide: Applying AEO with Schema.org JSON-LD'),
        P('검색·답변 엔진이 가게 이름·주소·영업시간을 오해 없이 읽게 만드는 표준', 'Giving search and answer engines unambiguous entity facts'),
        'code',
        [
            [
                concepts_block(
                    concept(
                        P('구조화 데이터(JSON-LD) - 페이지의 핵심 사실을 기계가 읽는 JSON으로 명시',
                          'Structured data (JSON-LD) - declaring page entities in machine-readable JSON'),
                        P('Google Search Central 공식 권장 형식으로, HTML 디자인과 분리되어 유지보수 용이',
                          'Recommended by Google Search Central and kept cleanly separate from HTML layout'),
                    ),
                    concept(
                        P('작성 및 검증 가이드 - 구체적 타입 선택 · 화면 내용 일치 · 공식 도구 테스트',
                          'Authoring & validation - use specific types, match visible text, and test'),
                        P('일반 LocalBusiness보다 Restaurant 같은 구체적 @type 사용 권장',
                          'Prefer specific types like Restaurant over generic LocalBusiness'),
                        P('배포 전 Google Rich Results Test로 문법·필수 속성(name · address) 통과 확인',
                          'Validate required fields (name, address) with Google Rich Results Test'),
                    ),
                )
            ],
            [
                code_block(
                    P('HTML <head> · FoodMap Restaurant JSON-LD 예시', 'HTML <head> · FoodMap Restaurant JSON-LD example'),
                    '<script type="application/ld+json">\n  {\n    "@context": "https://schema.org",\n    "@type": "Restaurant",\n    "name": "아주 국밥",\n    "servesCuisine": "Korean",\n    "priceRange": "₩",\n    "address": {\n      "@type": "PostalAddress",\n      "addressLocality": "Suwon",\n      "addressCountry": "KR"\n    }\n  }\n</script>',
                    'html',
                    58,
                ),
            ],
        ],
        sources=['https://schema.org/Restaurant', 'https://developers.google.com/search'],
    ),
    slide(
        'geo-crawlers-llmstxt-guide',
        P('따라하기: GEO와 AI 크롤러 제어 · llms.txt', 'Guide: GEO, AI Crawler Controls, and llms.txt'),
        P('학습용 봇과 검색·인용용 봇을 구분 허용하고 에이전트용 요약 파일 제공', 'Separating training vs. search bots and offering a clean agent summary'),
        'code',
        [
            [
                concepts_block(
                    concept(
                        P('AI 크롤러의 역할 분화 - 모델 학습용 봇과 실시간 검색·인용용 봇의 구분',
                          'AI crawler split - separating model training bots from live search bots'),
                        P('모든 AI 봇을 일괄 차단하면 ChatGPT Search·Perplexity 출처 링크에서도 제외',
                          'Blocking every AI bot also removes your site from AI search citations'),
                        P('학습용(GPTBot·Google-Extended)은 정책에 따라 차단, 검색용(OAI-SearchBot·PerplexityBot)은 허용',
                          'Block training bots if desired while allowing OAI-SearchBot and PerplexityBot'),
                    ),
                    concept(
                        P('llms.txt 규격 - 루트 경로(/llms.txt)에 두는 마크다운 핵심 안내 파일',
                          'llms.txt spec - a root Markdown index summarizing key pages for agents'),
                        P('Google 검색은 순위 신호로 미사용 — 개발자 문서·에이전트용 보조 인덱스로 활용',
                          'Ignored by Google Search ranking; use as a lightweight aid for AI agents'),
                    ),
                )
            ],
            [
                code_block(
                    P('public/robots.txt · 학습용 차단 / 검색·인용용 허용', 'public/robots.txt · block training, allow search bots'),
                    'User-agent: GPTBot\nDisallow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: PerplexityBot\nAllow: /\n\nSitemap: https://foodmap.example.com/sitemap.xml',
                    'text',
                    54,
                ),
                code_block(
                    P('public/llms.txt · AI 에이전트용 핵심 안내 예시', 'public/llms.txt · concise guide for AI agents'),
                    '# Ajou FoodMap\n> Campus restaurant directory around Ajou University.\n\n## Core Pages\n- [Restaurant List](https://foodmap.example.com/): Verified spots',
                    'text',
                    66,
                ),
            ],
        ],
        sources=['https://llmstxt.org/', 'https://developers.google.com/search'],
    ),
    slide(
        'guide-google-naver-index',
        P('따라하기: 구글 · 네이버 사이트 색인 등록', 'Guide: Indexing Your Site on Google and Naver'),
        P('검색엔진에 내 도메인을 공식 등록하고 첫 페이지 색인을 시작하는 4단계', 'Four practical steps to verify ownership and request indexing'),
        'visual',
        [
            [
                flow_block(
                    [
                        (P('1. 소유권 인증', '1. Verify Ownership'),
                         P('구글: DNS TXT 레코드로 도메인 속성 인증\n네이버: HTML 메타태그 또는 인증 파일 배치',
                           'Google: DNS TXT domain property\nNaver: HTML meta tag or file')),
                        (P('2. robots · sitemap 제출', '2. Submit Crawl Files'),
                         P('robots.txt 문법 점검 후\nsitemap.xml 주소 제출',
                           'Validate robots.txt and\nsubmit sitemap.xml URL')),
                        (P('3. URL 검사 · 수집 요청', '3. Inspect & Request Crawl'),
                         P('구글 URL 검사로 렌더링 HTML 확인\n네이버 웹페이지 수집 · IndexNow 연동',
                           'Check rendered HTML in GSC;\nrequest crawl or IndexNow on Naver')),
                        (P('4. 색인 상태 확인', '4. Confirm Coverage'),
                         P('색인 생성 보고서에서 제외·오류(404·차단) 점검',
                           'Check coverage reports for 404 or blocked pages')),
                    ],
                    P('1장에서 배운 DNS TXT 레코드로 구글 도메인 속성을 인증하면 www·서브도메인까지 한 번에 관리',
                      'DNS TXT domain verification in GSC covers http, https, and all subdomains at once'),
                )
            ],
            [
                table_block(
                    [P('단계', 'Step'), P('Google Search Console', 'Google Search Console'), P('네이버 서치어드바이저', 'Naver Search Advisor')],
                    [
                        [P('등록 주소', 'Console'), P('search.google.com/search-console', 'search.google.com/search-console'),
                         P('searchadvisor.naver.com', 'searchadvisor.naver.com')],
                        [P('추천 인증', 'Verification'), P('도메인 속성 (DNS TXT)', 'Domain property (DNS TXT)'),
                         P('HTML <meta> 태그 또는 파일', 'HTML <meta> tag or file')],
                        [P('제출 항목', 'Submission'), P('sitemap.xml · URL 검사', 'sitemap.xml & URL Inspection'),
                         P('robots.txt · sitemap · IndexNow', 'robots.txt, sitemap & IndexNow')],
                        [P('핵심 점검', 'Key Check'), P('JS 렌더링 결과 · Core Web Vitals', 'JS rendered DOM & Web Vitals'),
                         P('웹페이지 수집 현황 · 진단', 'Crawl status & diagnostics')],
                    ],
                )
            ],
        ],
        sources=['https://developers.google.com/search', 'https://searchadvisor.naver.com/'],
    ),
    slide(
        'ops-analytics-concept-guide',
        P('운영 지표 분석: Search Console · GA4 · 현대 스택', 'Operational Analytics: GSC, GA4, and Modern Tools'),
        P('검색 유입·사용자 행동·실제 속도를 측정하고 개인정보 동의를 지키는 방법', 'Measuring traffic, user actions, Core Web Vitals, and privacy consent'),
        'code',
        [
            [
                concepts_block(
                    concept(
                        P('운영 지표의 3가지 층 - 검색 유입 · 화면 행동 · 실제 성능(Web Vitals)',
                          'Three metric layers - search discovery, in-app behavior, and real-user speed'),
                        P('GSC는 노출·클릭·CTR·순위를, GA4·Clarity는 이탈 지점과 전환(로그인·제보)을 측정',
                          'GSC tracks impressions/CTR; GA4 and Clarity reveal drop-offs and conversions'),
                    ),
                    concept(
                        P('React SPA와 동의 준수 - 가상 page_view 전송과 PIPA·GDPR 사전 동의',
                          'React SPA & consent - virtual page_view tracking and opt-in compliance'),
                        P('추적 쿠키(GA4) 사용 전 Consent Mode v2 기본 denied · 한국어 처리방침 고지 필수',
                          'Default Consent Mode v2 to denied before opt-in and disclose transfers in Korean'),
                    ),
                ),
                table_block(
                    [P('도구 (2026 표준)', 'Tool (2026 Standard)'), P('주요 역할', 'Best Used For')],
                    [
                        [P('GA4', 'GA4'), P('표준 유입 채널·전환 추적 · 광고 성과 연계', 'Standard traffic & ad attribution')],
                        [P('Vercel Analytics / Speed', 'Vercel Analytics / Speed'), P('쿠키리스 방문자 + 실사용자 LCP·INP·CLS', 'Cookieless traffic + real Web Vitals')],
                        [P('Microsoft Clarity', 'Microsoft Clarity'), P('무료 히트맵 · 세션 리플레이 · 클릭 오류 탐지', 'Free heatmaps & session replays')],
                        [P('PostHog / Plausible', 'PostHog / Plausible'), P('로그인 후 SaaS 퍼널(PostHog) · 초경량(Plausible)', 'Logged-in funnels / lightweight stats')],
                    ],
                ),
            ],
            [
                code_block(
                    P('React Router · SPA 라우트 변경 시 GA4 가상 페이지뷰 전송', 'React Router · send virtual GA4 page_view on route change'),
                    "useEffect(() => {\n  if (window.gtag) {\n    window.gtag('event', 'page_view', {\n      page_path: location.pathname + location.search,\n      page_title: document.title\n    });\n  }\n}, [location]);",
                    'javascript',
                    58,
                ),
                note_block(P('초심자 추천 시작 조합: Google Search Console + Vercel Speed Insights + Microsoft Clarity(무료)',
                             'Beginner starter stack: Google Search Console + Vercel Speed Insights + Microsoft Clarity')),
            ],
        ],
        sources=['https://developers.google.com/tag-platform/security/concepts/consent-mode'],
    ),
]
