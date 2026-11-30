"""Chapter 3 title outline and standalone bilingual preview."""

import sys
from pathlib import Path

from dsl import P, slide

COVER_TITLE = P('AI 모델 서비스 연동', 'Integrating AI Models into Web Services')
COVER_SUBTITLE = P(
    '내 웹 서비스에서 AI가 맡을 작업부터 첫 API 호출까지',
    'From choosing an AI task for your web service to making the first API call',
)

TOPICS = [
    (
        'ai-task-selection',
        P('AI 모델에 맡길 작업', 'Choosing a Task for the AI Model'),
        P('서비스에서 AI가 처리할 입력과 기대 결과',
          'The input your service sends to the model and the result it needs'),
    ),
    (
        'server-side-ai-request',
        P('서버를 거치는 AI 요청', 'Server-Side AI Requests'),
        P('브라우저의 요청을 받은 서버가 API 키로 외부 모델을 호출',
          'The browser requests a result from your server, which calls the model with an API key'),
    ),
    (
        'ai-model-selection',
        P('AI 모델 선택', 'Choosing an AI Model'),
        P('필요한 입력과 결과에 맞춰 품질·응답 시간·비용 비교',
          'Compare quality, response time, and cost for the input and output you need'),
    ),
    (
        'first-ai-api-call',
        P('AI API 첫 호출', 'The First AI API Call'),
        P('공식 문서에서 내 서버 언어에 맞는 예제를 찾아 응답 확인',
          'Run an official quickstart for your server-side language and runtime'),
    ),
    (
        'ai-request-structure',
        P('AI 요청의 구성', 'What an AI Request Contains'),
        P('모델이 수행할 작업은 지시로, 처리할 자료는 입력으로 전달',
          'Instructions describe the task, and input provides the material to process'),
    ),
    (
        'ai-response-format',
        P('AI 응답의 형식', 'AI Response Formats'),
        P('한 문장으로 받는 응답과 요약·태그를 항목별로 받는 응답',
          'A plain-text answer or a structured response with separate fields for summary and tags'),
    ),
    (
        'ai-request-failure',
        P('AI 요청의 실패 처리', 'Handling AI Request Failures'),
        P('요약을 받지 못했을 때 원문을 유지하고 상태를 안내',
          'Keep the original submission visible and tell the user when the summary is unavailable'),
    ),
    (
        'ai-usage-and-cost',
        P('AI API 사용량과 비용', 'AI API Usage and Cost'),
        P('요청 횟수와 입력·출력 분량이 비용에 미치는 영향',
          'How request volume and input and output token counts affect cost'),
    ),
    (
        'ai-response-streaming',
        P('응답 스트리밍', 'Response Streaming'),
        P('답변이 완성되기 전에 도착한 부분부터 화면에 표시',
          'Show each part of the answer as it arrives'),
    ),
    (
        'ai-retrieval-augmented-generation',
        P('서비스 자료를 활용한 답변 (RAG)', 'Retrieval-Augmented Generation (RAG)'),
        P('서비스에서 질문과 관련된 자료를 찾아 모델에 함께 전달',
          'Find relevant data in your service and send it to the model with the question'),
    ),
    (
        'ai-rag-implementation',
        P('RAG 구현 방법', 'Implementing RAG'),
        P('자료 검색 → 근거 전달 → 답변 검증',
          'Retrieve relevant records → Pass context to the model → Verify the answer'),
    ),
    (
        'first-ai-feature-design',
        P('내 프로젝트의 첫 AI 기능 설계', 'Designing the First AI Feature for Your Project'),
        P('보낼 입력과 기대 결과, 실패 시 화면을 정하고 첫 호출 예제 찾기',
          'Define the input, expected output, and failure state, then find a quickstart example'),
    ),
]

if __name__ == '__main__':
    from chapters import WEEK

    lecture = Path(__file__).resolve().parents[1]
    sys.path.insert(0, str(lecture.parent / 'authoring'))
    from deck_builder import build

    build(
        lecture / 'chapter-03-titles',
        WEEK,
        COVER_SUBTITLE,
        [slide(ident, title, subtitle, 'single', [[]]) for ident, title, subtitle in TOPICS],
        cover_title=COVER_TITLE,
    )
