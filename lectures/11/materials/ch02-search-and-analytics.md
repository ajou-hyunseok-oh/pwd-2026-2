# 챕터 2 · 검색 노출과 방문 분석

## 학습 목표

- 공개 상세 페이지가 수집되고 검색 목록에 저장되는 과정을 설명한다.
- FoodMap의 초기 HTML과 화면에 표시된 내용을 비교하고, 검색 도구로 상세 주소의 상태를 확인한다.
- 화면에 보이는 가게 정보를 구조화하고, 검색 결과의 노출·클릭과 방문 후 행동을 구분한다.

2주차의 검색엔진 흐름과 HTML 구조, 8주차의 FoodMap 상세 화면, 11주차 챕터 1의 HTTPS 주소와 DNS TXT 레코드를 이어서 사용한다.

| 슬라이드 | 학생이 확인할 내용 |
| --- | --- |
| 10 · 검색 노출과 방문 분석 | 배포한 페이지에 직접 접속하는 과정과 검색 결과를 거쳐 방문하는 과정 |
| 11 · 검색 결과가 만들어지는 과정 | 웹 크롤러의 페이지 수집 → 색인 → 결과 표시. 검색 링크, 직접 답변, AI 답변 속 출처의 화면 예 |
| 12 · 웹 크롤러가 받는 초기 HTML | 웹 크롤러의 정의와 동작. 링크로 주소 발견 → HTTP 요청 → 응답 HTML 읽기 |
| 13 · 검색엔진을 위한 사이트 안내 파일 | 크롤러 방문 규칙과 공개 URL 목록 작성 → 배포 → 사이트맵 제출과 상태 점검 |
| 14 · 웹페이지의 구조화 데이터 | JSON-LD의 어휘를 지정하는 `@context`와 대상의 유형을 지정하는 `@type` |
| 15 · 답변 엔진과 생성형 AI 검색 최적화 | AEO의 직접 답변과 GEO의 출처 확인 · 공개 상세 페이지 배포와 AI 검색 노출 점검 |
| 16 · 검색 유입과 방문 후 행동 분석 | Search Console의 검색 실적과 GA4의 상세 페이지 조회·제보 완료 확인 |

## 공개 상세 페이지 실습

8주차 FoodMap은 `index.html`에 공통 제목과 빈 `root`를 두고, `HashRouter`로 상세 화면을 연다. 상세 화면의 이름과 주소는 브라우저가 식당 API를 호출한 뒤 표시된다. 먼저 기존 상세 주소에서 소스 보기를 열고, 개발자 도구의 요소 탭에서 완성된 화면의 HTML을 비교한다.

다음 예시를 Vite 프로젝트의 `public/restaurant-demo.html`로 저장하면 빌드 결과에 정적 파일로 복사된다. 시작 페이지나 목록에서 `<a href="/restaurant-demo.html">아주 국밥</a>`으로 연결한다. 배포 환경에서 주소를 직접 열고 소스 보기로 제목·이름·주소를 확인한다. 예제의 가게명과 주소는 가상 값이며, 공개 운영에 적용할 때 화면과 JSON-LD 양쪽에 확인한 실제 정보를 넣는다.

```html
<!doctype html>
<html lang="ko">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>아주 국밥 | FoodMap</title>
    <script type="application/ld+json">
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
    </script>
  </head>
  <body>
    <main>
      <h1>아주 국밥</h1>
      <p>경기도 수원시 영통구 예시로 10</p>
    </main>
  </body>
</html>
```

`@context`는 JSON-LD의 짧은 용어를 어떤 어휘로 해석할지 지정한다. `"@context": "https://schema.org"`를 쓰면 `name`과 `address`를 Schema.org의 정의로 해석한다. 주소 객체의 `streetAddress`와 `addressLocality`에도 같은 기준이 적용된다. `@type`은 그 어휘에서 지금 설명하는 대상의 유형을 고른다. 바깥 객체의 `Restaurant`은 식당을 뜻하므로 `name`의 값은 식당 이름이다. 주소 객체의 `PostalAddress`는 그 주소를 구성하는 항목을 묶는다. [W3C JSON-LD 명세](https://www.w3.org/TR/json-ld11/#the-context), [Schema.org Restaurant](https://schema.org/Restaurant), [Schema.org PostalAddress](https://schema.org/PostalAddress)

| 점검 | 관찰할 결과 |
| --- | --- |
| 소스 보기 | 가게 이름과 주소가 자바스크립트 실행 전 응답에도 포함 |
| [Google 리치 결과 테스트](https://search.google.com/test/rich-results) | HTML 코드를 넣거나 공개 주소로 식당 정보의 인식 여부와 표시 자격을 점검 |
| [Google Search Console](https://search.google.com/search-console) | 소유권이 확인된 실제 도메인에서 URL 검사로 현재 색인 상태와 실시간 접근 가능 여부를 각각 확인 |
| [네이버 서치어드바이저](https://searchadvisor.naver.com/) | 소유권 확인 후 사이트맵 제출과 상세 페이지 수집 결과 확인 |

## robots.txt와 sitemap.xml 배포 실습

Vite 프로젝트의 `public/`에 아래 두 파일을 UTF-8로 저장한다. Vite는 기본 설정에서 두 파일을 빌드 결과인 `dist/`의 루트에 복사한다. `dist/`를 도메인 루트에 배포한 뒤 브라우저에서 두 주소를 직접 연다. 아래 예시의 `foodmap.example.com`은 실제로 소유권을 확인한 배포 호스트로 바꾼다. [Vite의 public 디렉터리](https://vite.dev/guide/assets.html#the-public-directory)

| 프로젝트 파일 | 배포 후 확인할 주소 | 확인할 응답 |
| --- | --- | --- |
| `public/robots.txt` | `https://foodmap.example.com/robots.txt` | HTTP 200과 일반 텍스트 규칙 |
| `public/sitemap.xml` | `https://foodmap.example.com/sitemap.xml` | HTTP 200과 사이트맵 XML |

`robots.txt`는 해당 호스트의 루트에 둔다. 사이트 전체의 페이지를 담는 사이트맵도 루트 배치를 권장한다. 하위 경로에 배포하는 경우에도 크롤러가 읽는 robots.txt 위치는 호스트 루트의 `/robots.txt`다. 두 주소에서 앱의 HTML이 보이면 정적 파일 배포 경로와 SPA 대체 응답 설정을 확인한다. [Google의 robots.txt 적용 범위](https://developers.google.com/crawling/docs/robots-txt/robots-txt-spec), [Google의 사이트맵 배치 기준](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)

### public/robots.txt

크롤러가 어떤 경로의 페이지를 가져올 수 있는지 지정하는 일반 텍스트 파일이다. `User-agent: *`는 아래 규칙의 대상을 모든 크롤러로 지정한다. `Disallow: /preview/`는 예시 호스트에서 `/preview/`로 시작하는 경로의 수집을 제한한다. 앞 장의 `/restaurant-demo.html`에는 이 제한이 적용되지 않는다. `Sitemap:` 뒤에는 두 번째 파일의 전체 URL을 적는다. robots.txt로 제한한 URL도 다른 링크를 통해 Google 검색에 나타날 수 있다. 외부 공개를 막아야 하는 페이지에는 인증을 적용한다. [Google의 robots.txt 규칙 해석](https://developers.google.com/crawling/docs/robots-txt/robots-txt-spec), [네이버의 robots.txt 설정 가이드](https://searchadvisor.naver.com/guide/seo-basic-robots)

```text
User-agent: *
Disallow: /preview/

Sitemap: https://foodmap.example.com/sitemap.xml
```

### public/sitemap.xml

검색엔진이 발견하기를 원하는 공개 페이지의 URL 목록이다. `<urlset>` 안에 페이지당 `<url>`을 하나씩 추가하고 `<loc>`에 HTTPS와 호스트를 포함한 전체 주소를 적는다. 목록에는 브라우저로 열 수 있는 공개 대표 주소를 넣는다. 네이버에 제출하는 사이트맵의 모든 URL은 소유 확인한 사이트와 같은 도메인을 사용한다. [Google의 사이트맵 작성 가이드](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap), [네이버의 사이트맵 제출 조건](https://searchadvisor.naver.com/guide/request-feed)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://foodmap.example.com/restaurant-demo.html</loc>
  </url>
</urlset>
```

### 검색엔진이 두 파일을 읽는 방식

| 검색엔진 | robots.txt | sitemap.xml |
| --- | --- | --- |
| Google | Googlebot은 루트에서 가져온 규칙을 URL 경로와 대조해 수집 가능 여부를 판단한다. [robots.txt 명세](https://developers.google.com/crawling/docs/robots-txt/robots-txt-spec) | robots.txt의 `Sitemap:` 주소나 Search Console 제출로 파일을 발견할 수 있다. 목록을 페이지 발견과 크롤링의 단서로 활용한다. 제출해도 수집이나 색인이 보장되지는 않는다. [사이트맵 작성 및 제출](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap), [사이트맵 개요](https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview) |
| 네이버 | 검색로봇 Yeti는 루트의 수집 규칙을 따르며 `Sitemap:` 줄에서 사이트맵 위치를 확인할 수 있다. [robots.txt 설정](https://searchadvisor.naver.com/guide/seo-basic-robots) | 제출된 사이트맵을 콘텐츠 피드로 보고 주기적으로 다시 방문한다. 수집 성공과 검색 결과 노출은 별도로 확인한다. [사이트맵 제출](https://searchadvisor.naver.com/guide/request-feed), [수집요청](https://searchadvisor.naver.com/guide/request-crawl) |

### 사이트맵 제출과 상세 페이지 점검

1. Google에서 도메인 속성을 추가하고 인증용 TXT 레코드를 DNS에 등록한다. 소유권 확인 후 **Sitemaps**에서 배포한 사이트맵 URL을 제출하고 처리 오류를 확인한다. **URL 검사**에 상세 페이지 URL을 넣어 현재 색인 상태를 확인한다. 실시간 테스트에서 접근이 가능해도 색인 상태는 미등록일 수 있다. [Google Search Console](https://search.google.com/search-console/about), [소유권 확인](https://support.google.com/webmasters/answer/9008080), [사이트맵 보고서](https://support.google.com/webmasters/answer/7451001), [URL 검사](https://support.google.com/webmasters/answer/9012289)
2. 네이버에서 사이트를 추가하고 안내에 따라 메인 페이지의 HTML 태그 또는 확인용 HTML 파일로 소유권을 확인한다. **웹마스터도구 → 요청 → 사이트맵 제출**에 배포한 사이트맵 URL을 입력한다. 필요한 경우 **웹페이지 수집 요청**에 상세 페이지 URL을 제출하고 처리 결과를 확인한다. [네이버 서치어드바이저](https://searchadvisor.naver.com/), [사이트 등록 및 소유확인](https://searchadvisor.naver.com/guide/faq-start-register), [사이트맵 제출](https://searchadvisor.naver.com/guide/request-feed), [웹페이지 수집 요청](https://searchadvisor.naver.com/guide/request-crawl)

- [Google 검색의 JavaScript 처리](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)
- [Google의 URL 구조](https://developers.google.com/search/docs/crawling-indexing/url-structure)
- [Google 지역 비즈니스 구조화 데이터](https://developers.google.com/search/docs/appearance/structured-data/local-business)

## 15번 실습 · 내 사이트의 AI 검색 노출 점검

AEO(Answer Engine Optimization)는 사용자의 질문에 필요한 답을 페이지에서 바로 찾을 수 있게 구성하는 관점이다. GEO(Generative Engine Optimization)는 AI가 여러 출처를 바탕으로 답변을 만들 때 내 페이지를 근거로 활용할 수 있도록 확인 가능한 정보를 제공하는 관점이다. 두 용어는 실무에서 겹쳐 쓰인다. 두 관점 모두 페이지를 발견하고 수집할 수 있는 구조와 독자에게 도움이 되는 콘텐츠에서 출발한다. [Google AI 검색 최적화 가이드](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide), [GEO 연구 논문](https://arxiv.org/abs/2311.09735)

강의의 FoodMap 클라이언트는 `#/restaurant/…`로 화면을 전환하고 브라우저에서 API 응답을 받아 상세 내용을 채운다. 수집할 페이지를 만들 때는 앞 실습의 `/restaurant-demo.html`처럼 상세 콘텐츠를 직접 열 수 있는 주소를 두고, 초기 HTML에 가게별 제목과 핵심 정보를 포함한다. 내용이 자주 바뀌면 서버에서 HTML을 생성하고, 변경 빈도가 낮으면 배포할 때 정적 HTML을 생성할 수 있다. [FoodMap 라우팅 코드 리뷰](../../06/client-review/index.html), [Google의 JavaScript 검색 최적화](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics), [Google URL 구조](https://developers.google.com/search/docs/crawling-indexing/url-structure)

| 순서 | 배포한 사이트에서 직접 확인할 내용 |
| --- | --- |
| 1. 사용자 질문과 답 | 사용자가 검색할 질문을 하나 정하고 페이지에서 답을 찾는다. FoodMap의 “아주 국밥은 어디에 있나요?”라면 페이지 상단에서 가게 이름과 주소를 바로 확인할 수 있어야 한다. |
| 2. 확인 가능한 근거 | 이용자가 직접 확인할 수 있는 원문과 근거를 제공한다. 예를 들어 현장에서 확인한 정문 출구, 도보 경로와 확인 날짜를 같은 상세 페이지에 적고 변경 시 갱신한다. 아주 국밥은 가상 학습 사례다. |
| 3. 공개 주소와 수집 | 로그아웃 상태에서 상세 HTTPS 주소가 200으로 응답하는지 확인한다. 목록에서 상세 주소로 이어지는 HTML 링크, 초기 HTML의 핵심 정보, 사이트맵의 대표 주소를 확인한다. `robots.txt`와 호스팅의 방화벽·봇 차단 규칙도 확인한다. |
| 4. 서비스별 노출 조건 | Google은 Search Console에서 URL의 색인 상태, 검색 결과 설명(스니펫)을 막는 설정, 설정 메뉴의 검색 생성형 AI 포함 여부를 점검한다. ChatGPT 검색은 `OAI-SearchBot`이 공개 페이지에 접근 가능한지 확인한다. [Google 생성형 AI 포함 설정](https://support.google.com/webmasters/answer/16908024?hl=en), [OpenAI 크롤러 문서](https://developers.openai.com/api/docs/bots) |
| 5. 검색 결과와 방문 | 같은 대표 질문으로 AI 검색을 실행해 답변에 내 상세 페이지 링크가 붙는지 살펴본다. 날짜, 서비스, 질문, 실제 출처 URL을 남겨 다음 점검과 비교한다. Google은 Search Console의 생성형 AI 실적 보고서에서 페이지별 노출을 확인한다. 인용 여부와 사이트에 들어온 방문은 각각 확인한다. [Google 생성형 AI 실적 보고서](https://developers.google.com/search/blog/2026/06/gen-ai-performance-reports), [Google의 AI 답변 출처 선택](https://developers.google.com/search/docs/fundamentals/gen-ai-attribution-factuality) |

검색 포함 설정과 수집 허용은 서비스가 페이지를 검토할 수 있게 한다. 실제 답변에 쓸 출처는 검색 서비스가 질문에 따라 선택한다. Google은 AI 검색에도 기본 SEO를 적용하며 `llms.txt`나 AI 전용 마크업을 사용하지 않는다고 안내한다. 구조화 데이터는 앞 장처럼 페이지 정보를 설명하고 리치 결과를 지원하는 데 활용한다. [Google AI 검색 최적화 가이드](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)

### ChatGPT 검색과 모델 학습의 방문 규칙

OpenAI는 ChatGPT 검색용 `OAI-SearchBot`과 모델 학습용 `GPTBot`을 독립적으로 설정하도록 지원한다. 아래는 13번 예제의 `/preview/` 수집 제한을 검색 봇에도 적용하고, 학습용 크롤러의 수집을 제한하는 선택 예시다. 기존 파일에 반영할 때는 사이트맵 주소와 다른 크롤러 그룹을 함께 확인한다. [OpenAI 크롤러 문서](https://developers.openai.com/api/docs/bots)

```text
User-agent: OAI-SearchBot
Allow: /
Disallow: /preview/

User-agent: GPTBot
Disallow: /
```

## 16번 실습 · 같은 기간의 검색 실적과 방문 행동 확인

1. **Search Console**에서 사이트 속성을 고르고 검색 결과 실적 보고서를 연다. 예를 들어 최근 28일을 선택하고 **페이지** 탭에서 실제 상세 URL을 고른다. 그 주소가 Google 검색 결과에 1,000회 노출되고 50회 클릭됐다면 클릭률은 5%다. 이전 28일과 비교한 뒤 **검색어** 탭에서 클릭이나 노출이 달라진 검색어를 찾는다. [검색 실적 보고서 열기](https://search.google.com/search-console/performance/search-analytics), [실적 보고서 도움말](https://support.google.com/webmasters/answer/7576553?hl=ko)
2. **GA4**에서 같은 기간을 선택한다. **보고서 → 참여 → 페이지 및 화면**에서 개선 예시 `/restaurant-demo.html`의 **조회수**를 확인한다. 기존 해시 기반 상세 경로는 기본 `page_location`에서 `#` 뒤가 생략되므로 아래의 라우트별 측정 절차를 적용한다. 같은 사람이 같은 페이지를 여러 번 열면 각 조회가 집계된다. 제보는 서버가 등록 성공을 응답한 뒤 `report_submitted`라는 맞춤 이벤트를 전송하도록 구현하고, **보고서 → 참여 → 이벤트**에서 그 이름의 **이벤트 수**를 확인한다. 메뉴 구성은 속성에서 사용하는 보고서 모음에 따라 달라질 수 있다. [Google Analytics 열기](https://analytics.google.com/analytics/web/), [페이지 및 화면](https://support.google.com/analytics/answer/12926732?hl=ko), [이벤트 보고서](https://support.google.com/analytics/answer/12926615?hl=ko), [이벤트 설정](https://developers.google.com/analytics/devguides/collection/ga4/events)
3. GA4에서 Google 자연 검색으로 들어온 방문만 확인하려면 **보고서 → 획득 → 트래픽 획득**에서 측정기준을 **세션 소스/매체**로 고르고 `google / organic`을 찾는다. Search Console은 Google 검색 결과의 클릭을 집계하고, GA4의 페이지 조회수에는 다시 열린 페이지와 여러 채널에서 들어온 방문도 포함될 수 있다. [GA4 트래픽 획득 보고서](https://support.google.com/analytics/answer/12923437?hl=ko)

### React SPA의 수동 페이지 조회 예시

먼저 자동 수집으로 상세 화면 이동이 올바르게 기록되는지 확인한다. 수동 방식이 필요하면 GA4의 브라우저 기록 기반 자동 페이지 조회를 끄고, 태그 설정의 `send_page_view: false`로 최초 자동 조회를 끈다. Google 태그 로드와 동의 처리가 끝난 뒤 라우터 안에서 아래 컴포넌트를 한 번 사용한다. 8주차의 해시 기반 주소에서도 `useLocation`의 경로 변경을 기준으로 조회를 기록한다. 예제는 공개 목록과 상세 화면만 대상으로 하고, 전송 주소에서 검색 매개변수와 기타 경로를 제외한다.

```jsx
import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

export default function PublicPageViews() {
  const { pathname } = useLocation();
  const lastPath = useRef(null);

  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    if (pathname !== '/list' && !/^\/restaurant\/[^/]+$/.test(pathname)) return;

    window.gtag('event', 'page_view', {
      page_location: new URL(pathname, window.location.origin).href,
      page_title: document.title,
    });
  }, [pathname]);

  return null;
}
```

`page_location`은 화면을 구별하기 위해 만든 분석용 주소다. [GA4 DebugView 안내](https://developers.google.com/analytics/devguides/collection/ga4/single-page-applications)에 따라 테스트 환경에서 목록 → 상세 → 목록 순으로 이동해 해당 화면마다 조회가 한 건씩 기록되는지 확인한다. [GA4 자동 페이지 조회 설정](https://developers.google.com/analytics/devguides/collection/ga4/views) · [Search Console 지표 정의](https://support.google.com/webmasters/answer/7042828)

### 성능과 분석 도구

| 분석 대상 | 도구 예시 | 확인하는 내용 |
| --- | --- | --- |
| 사이트 방문 집계 | Vercel Web Analytics, Plausible | 페이지별 방문과 유입 경로 |
| 방문자의 화면 사용 | Microsoft Clarity, PostHog | 화면별 클릭 분포나 기록한 행동의 순서 |
| 실사용자의 성능 | Vercel Speed Insights | 큰 콘텐츠가 보이는 시점(LCP), 조작에 대한 반응(INP), 의도하지 않은 화면 이동(CLS) |
| 사용자 동의 선택 | Google Consent Mode | 사용자가 선택한 동의 상태를 Google 태그 동작에 반영 |

측정 도구를 켜기 전에 수집 항목과 전송 값을 확인한다. 동의 선택을 받는 화면과 그 선택을 태그에 전달하는 설정은 각각 확인한다. [Google Consent Mode](https://developers.google.com/tag-platform/security/concepts/consent-mode) · [Core Web Vitals](https://web.dev/articles/vitals)

## 보충 · 공개 페이지 운영 설정

| 설정 | 사용하는 상황 |
| --- | --- |
| `canonical` | 내용이 같은 주소가 여럿일 때 선호하는 대표 주소를 검색엔진에 알림 |
| Open Graph | 메시지나 소셜 플랫폼에서 링크를 공유할 때 제목·이미지 등 미리보기 정보 제공 |
| IndexNow | 지원하는 검색엔진에 페이지 주소가 추가되거나 바뀌었음을 알림 |
| `llms.txt` | 사이트 요약과 주요 링크를 마크다운으로 정리하는 제안 형식. Google 검색 및 AI 기능의 노출은 공식 검색 가이드의 요건에 따라 준비 |

- [대표 URL 설정](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)
- [Open Graph 프로토콜](https://ogp.me/)
- [IndexNow 문서](https://www.indexnow.org/documentation)
- [OpenAI 검색용·학습용 크롤러](https://developers.openai.com/api/docs/bots)
- [Google AI 검색 최적화](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- [llms.txt 제안](https://llmstxt.org/)

## 수업 마무리

상세 페이지에 직접 접속할 수 있지만 검색 결과에서 찾기 어려운 사례를 제시한다. 학생은 공개 주소의 응답, 웹 크롤러가 확인한 내용, 현재 색인 상태를 순서대로 살펴본다. 노출·클릭과 방문 후 행동을 각각 어느 도구에서 확인할지도 설명한다.
