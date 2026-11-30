"""Week 11 cover subtitle and approved Option A chapter slides."""

from ch03_titles import COVER_SUBTITLE, COVER_TITLE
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
        'Registering a Domain and Connecting It to Your Site',
        lead=P(
            '도메인 구입 · DNS 연결 · HTTPS 보안과 배포 주소 정리',
            'Domain registration · DNS setup · HTTPS and deployment URLs',
        ),
    ),
    chapter(
        'search-optimization',
        '검색 노출과 방문 분석',
        'Search Visibility and Visitor Analytics',
        lead=P(
            '배포한 FoodMap이 검색에 나타나는 과정과 방문 후 행동',
            'How FoodMap appears in search and what visitors do next',
        ),
    ),
    chapter(
        'ai-integration',
        *COVER_TITLE,
        lead=COVER_SUBTITLE,
    ),
    chapter(
        'monetization',
        '웹 서비스 수익화: Google AdSense와 온라인 결제',
        'Web Service Monetization: Google\u00a0AdSense and Online Payments',
        lead=P(
            '수익화가 필요한 이유 · 광고와 결제의 구조 · 도입할 서비스와 시작 단계',
            'Why monetization matters · How ads and payments work · Services and first steps',
        ),
    ),
]
