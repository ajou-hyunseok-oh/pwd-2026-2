# Chapter 01 자료 수집·정리: 도메인 구입과 실서비스 연결

조사 기준일: **2026년 11월**  
핵심 방향: 8주차에 만든 React(Vercel) · Express(Render) · Supabase 서비스를 실제 구입한 도메인으로 연결할 때 가장 대중적으로 사용하는 등록기관, DNS 관리 조합, HTTPS 및 도메인 통합 후속 설정을 정리한다.

---

## 1. 챕터 강의 목표

- 8주차까지 사용한 임시 호스팅 주소(`*.vercel.app`, `*.onrender.com`) 대신 **직접 도메인을 구입하여 실제 서비스 주소로 연결**하는 전 과정을 이해한다.
- 2026년 현재 가장 대중적인 도메인 등록기관(Cloudflare Registrar · Porkbun · Namecheap · 가비아)과 DNS 관리(Cloudflare DNS)의 장단점을 비교해 선택할 수 있다.
- DNS 레코드(`A`, `AAAA`, `CNAME`, `TXT`, 네임서버)를 설정해 프론트엔드(Vercel) · 백엔드(Render)에 커스텀 도메인과 HTTPS를 연결하고, 전환 후 반드시 갱신해야 하는 **Same-Site 쿠키 · CORS · 환경변수 · OAuth 복귀 주소**를 실수 없이 처리한다.

---

## 2. 선행 회차 연결

- **2주차**: `도메인 이름 → IP 주소`를 변환하는 DNS 기본 개념
- **8주차**: Vercel(React) · Render(Express) · Supabase 배포 구조, `.env` / `VITE_API_BASE_URL` / `CLIENT_URL` / Supabase `Site URL` · `Redirect URLs`
- **10주차**: 명시적 출처 CORS 설정과 보호 쿠키 속성(`HttpOnly`, `Secure`, `SameSite`)

---

## 3. 2026년 현재 대중화된 서비스·기술 조사 결과

### 3-1. 주요 도메인 등록기관(Registrar) 및 실무 선택 기준

| 등록기관 | 비용 구조 (.com 기준) | WHOIS 프라이버시 | 네임서버 변경 | 2026년 현재 실무 특징 및 추천 용도 |
| --- | --- | --- | --- | --- |
| **Cloudflare Registrar** | 도매 원가(마진 0, 연 ~$11.17 수준) | 무료 기본 제공 | **불가 (Cloudflare DNS 필수)** | 최저 유지비 + DDoS/DNSSEC/WAF 즉시 연계. Cloudflare DNS를 그대로 쓸 개발자에게 가장 대중적 |
| **Porkbun** | 첫해·갱신가 거의 동일(연 ~$11.81 수준) | 무료 기본 제공 | 자유 변경 | 불필요한 추가 상품(업셀) 없이 직관적인 UI, 깔끔한 가격으로 인디·스타트업 개발자 선호도 최상위 |
| **Namecheap** | 첫해 할인 vs **높은 갱신가($15~$18+)** | 무료 기본 제공 | 자유 변경 | 24/7 라이브 채팅과 오래된 생태계. 단, 2년차 이후 갱신 비용 상승 주의 |
| **가비아(Gabia)** | `.kr`/`.co.kr` 유리, `.com`은 상대적 고가 | 기본 보호/유료 옵션 구분 | 자유 변경 | **국내 세금계산서·한국어 전화 지원·국내 결제** 지원. 국내 법인/사업자가 많이 선택하며, 실무에서는 **가비아에서 구입 후 네임서버만 Cloudflare로 위임**하는 조합을 많이 사용 |

> **핵심 원리**: 도메인 **구입처(Registrar)**와 **DNS 관리처(Nameserver)**와 **웹 호스팅(Vercel·Render)**은 서로 다른 업체를 써도 무방하다.

### 3-2. DNS 레코드의 종류와 설정 규칙
| 레코드 | 역할 | Vercel · Render 실전 연결 값 | 주의사항 |
| --- | --- | --- | --- |
| `A` | 도메인을 IPv4 주소에 연결 | Vercel Apex: `76.76.21.21` / Render Apex: 안내 IP(예: `216.24.57.1`) | IPv4 전용 |
| `AAAA` | 도메인을 IPv6 주소에 연결 | IPv6 지원 호스트 | **Render 연결 시 기존 `AAAA` 레코드 반드시 삭제** (IPv6 미지원으로 라우팅·SSL 실패 유발) |
| `CNAME` | 도메인 별칭을 다른 도메인에 연결 | `www` → `cname.vercel-dns.com` / `api` → `*.onrender.com` | **Apex 루트 도메인(`@`)에는 표준 CNAME 불가(RFC 1034)** (Cloudflare CNAME Flattening / ALIAS 예외) |
| `TXT` | 소유권 인증 및 외부 서비스 검증 | 호스트 인증, Google Search Console, 네이버 서치어드바이저 | 복사 시 공백·따옴표 누락 주의 |

- **TTL(Time To Live)**: DNS 변경 전에는 TTL을 짧게(예: 300초 또는 Auto) 설정하면 전파·검증 대기 시간을 줄일 수 있음.

### 3-3. Vercel + Render + Cloudflare DNS 실전 연결 절차
1. **호스팅 대시보드에 도메인 먼저 등록**:
   - Vercel: `Project > Settings > Domains`에서 `example.com`과 `www.example.com` 추가 (Vercel 권장: `example.com` → `www.example.com` 또는 반대 방향 **301 리다이렉트** 자동 설정)
   - Render: `Service > Settings > Custom Domains`에서 `api.example.com` 추가
2. **DNS 레코드 입력 (등록기관 직접 관리 또는 Cloudflare DNS 위임)**:
   - Cloudflare DNS 사용 시 등록기관에서 **커스텀 네임서버**를 Cloudflare 제공 값(`*.ns.cloudflare.com`)으로 변경한 뒤, Cloudflare DNS 패널에 `A` / `CNAME` / `TXT` 입력.
   - **중요 실무 함정 — Cloudflare Proxy 상태**: Vercel·Render 연결 레코드는 초기 검증 및 Let's Encrypt 자동 SSL 발급 시 **DNS only(회색 구름)** 사용 권장. 주황 구름(Proxied)이 켜져 있으면 호스팅 측 인증서 발급이 막히거나 리다이렉트 루프가 발생할 수 있음(Render에서 프록시를 쓸 경우 SSL/TLS 모드 **Full** 필수).

### 3-4. HTTPS / TLS 인증서 및 인증·쿠키 일괄 갱신
- **HTTPS/TLS**: DNS가 검증되면 Vercel과 Render 모두 **Let's Encrypt TLS 인증서**를 자동 발급·갱신하고 HTTP → HTTPS 리다이렉트 제공.
- **Same-Origin vs Same-Site의 변화 (MDN · web.dev)**:
  - 임시 주소(`myapp.vercel.app` ↔ `myapi.onrender.com`): 서로 다른 사이트(**Cross-Site**) → 브라우저 쿠키 전송에 `SameSite=None; Secure` 필수.
  - 커스텀 도메인 통합(`https://example.com` ↔ `https://api.example.com`): 호스트가 달라 여전히 **Cross-Origin**(CORS `CLIENT_URL` 허용 필요)이지만, 같은 등록 도메인 `example.com`을 공유하므로 **Same-Site**가 되어 `SameSite=Lax` 쿠키 사용 가능.
- **도메인 전환 후 필수 체크리스트**:
  1. **Express(Render)**: `app.set('trust proxy', 1)` 설정, `CLIENT_URL=https://example.com` 변경 후 서버 재시작
  2. **React(Vercel)**: `VITE_API_BASE_URL=https://api.example.com` 변경 후 **재빌드** (빌드 시점에 정적 번들에 포함되므로 재빌드 필수)
  3. **Supabase Auth**: `Site URL` 및 `Redirect URLs`(`https://example.com/auth/callback`) 갱신 (필요 시 유료 플랜 Supabase Custom Domains로 `auth.example.com` 브랜딩 연결 가능)
  4. **소셜 로그인(Google · 네이버 · 카카오)**: 콘솔의 승인된 JavaScript 출처 및 Redirect URI에 새 도메인 추가

---

## 4. 슬라이드 제작용 자료 수집 체크리스트

- [ ] 등록기관 4종(Cloudflare · Porkbun · Namecheap · 가비아) 비교표
- [ ] `example.com` / `www` / `api` DNS 레코드 구성표 & Cloudflare 회색 구름(DNS only) vs 주황 구름 비교 도식
- [ ] `*.vercel.app` ↔ `*.onrender.com`(Cross-Site) vs `example.com` ↔ `api.example.com`(Same-Site) 쿠키·CORS 차이 시퀀스/표
- [ ] 도메인 전환 후 FoodMap 설정 체크리스트(`VITE_API_BASE_URL`, `CLIENT_URL`, `trust proxy`, Supabase `Redirect URLs`, OAuth 콘솔)
- [ ] `dig` / `nslookup` / `curl -I` 기반 DNS·HTTPS 확인 예시

---

## 5. 참고 출처

- Vercel Custom Domains Docs: https://vercel.com/docs/domains
- Render Custom Domains Docs: https://render.com/docs/custom-domains
- Cloudflare Registrar / DNS Docs: https://developers.cloudflare.com/registrar/ · https://developers.cloudflare.com/dns/
- Supabase Redirect URLs & Custom Domains: https://supabase.com/docs/guides/auth/redirect-urls · https://supabase.com/docs/guides/platform/custom-domains
- MDN HTTP Cookies / web.dev Same-Site: https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies · https://web.dev/articles/same-site-same-origin
