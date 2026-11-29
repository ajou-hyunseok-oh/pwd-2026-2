"""Week 11 cover subtitle and approved Option A chapter slides."""

from dsl import P, chapter

WEEK = 11
SUBTITLE = P(
    '도메인 연결 · 검색최적화·분석 · AI 연동 · 수익화',
    'Custom Domains · Search & Analytics · AI Integration · Monetization',
)

CHAPTER_SLIDES = [
    chapter(
        'domain-ops',
        '도메인 구입과 사이트 연결',
        'Buying and Connecting Your Domain',
        lead=P(
            '도메인 구입 · DNS 연결 · HTTPS 보안과 배포 주소 정리',
            'Buying a domain · DNS setup · HTTPS and deployment URLs',
        ),
    ),
    chapter(
        'search-optimization',
        '검색 최적화(SEO·AEO·GEO)와 운영 지표 분석',
        'Search Optimization (SEO·AEO·GEO) and Analytics',
        lead=P(
            'SEO·AEO·GEO의 의미와 중요성 · 메타태그·JSON-LD·llms.txt 개선 · Search Console과 GA4 지표 분석',
            'Why SEO, AEO, and GEO matter · metadata, JSON-LD, and llms.txt · Search Console and GA4 analytics',
        ),
    ),
    chapter(
        'ai-integration',
        'AI 모델(OpenAI·Gemini) 서비스 연동',
        'Integrating AI Models (OpenAI & Gemini)',
        lead=P(
            '서버 경유 API 연동 · 구조화 출력 · SSE 스트리밍 · RAG 확장 · 비용·속도·Rate Limit 관리',
            'Server-proxied APIs · structured outputs · SSE streaming · RAG · cost, latency, and rate limits',
        ),
    ),
    chapter(
        'monetization',
        '웹 서비스 수익화: 구글 웹광고와 간편 결제',
        'Web Service Monetization: Google Ads and Easy Payments',
        lead=P(
            'Google AdSense · ads.txt · CLS 관리 · 카카오페이·네이버페이·카드 통합 결제 연동과 서버 검증',
            'Google AdSense, ads.txt, and CLS · KakaoPay, NaverPay, and card integration with server verification',
        ),
    ),
]
