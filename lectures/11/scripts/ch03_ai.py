"""Chapter 03: Integrating AI models (OpenAI, Gemini, Vercel AI SDK) into web services."""

from dsl import (
    P,
    code_block,
    concept,
    concepts_block,
    flow_block,
    msg,
    note_block,
    seq_block,
    slide,
    table_block,
)

SLIDES = [
    slide(
        'ai-api-proxy-concept',
        P('내 서비스에 AI를 붙이는 원리: 서버 프록시 구조', 'How Web Services Call AI: The Server Proxy Pattern'),
        P('브라우저에서 직접 AI API를 호출하면 안 되는 이유와 백엔드 중계 흐름', 'Why browsers must never call AI APIs directly and how Express mediates'),
        'visual',
        [
            [
                concepts_block(
                    concept(
                        P('서비스 기능으로서의 AI - 개발 보조 도구가 아니라 사용자 요청을 처리하는 API',
                          'AI as a product feature - an API handling user requests inside your app'),
                        P('요약 · 분류 · 추천 · 이미지 분석 같은 기능을 서버 코드에서 LLM API로 호출해 제공',
                          'Your backend calls LLM APIs to power summaries, tagging, search, or analysis'),
                    ),
                    concept(
                        P('서버 경유 원칙 - API 키는 Express 서버 환경변수에만 보관',
                          'Server proxy rule - keep AI API keys strictly on the Express server'),
                        P('React 코드에 API 키를 넣으면 개발자 도구 Network 탭에서 즉시 탈취되어 요금 폭주 발생',
                          'Keys in React bundles are exposed in DevTools, risking stolen quota and huge bills'),
                        P('서버가 먼저 로그인 인증 · 입력 길이 검사 · 요청 횟수 제한을 거친 뒤 AI 호출',
                          'Express enforces auth, input limits, and rate limits before calling AI providers'),
                    ),
                )
            ],
            [
                seq_block(
                    [P('React 브라우저', 'React Browser'), P('Express 서버', 'Express Server'), P('OpenAI / Gemini', 'OpenAI / Gemini')],
                    [
                        msg(0, 1, P('POST /api/ai/summarize (사용자 입력)', 'POST /api/ai/summarize (user input)')),
                        msg(1, 1, P('로그인 · Rate Limit · 입력 길이 검증', 'Check auth, rate limit, input length'), focus=True),
                        msg(1, 2, P('API Key 헤더 + 시스템 지시 + 입력', 'API key + system instructions + input'), focus=True),
                        msg(2, 1, P('구조화 JSON / 스트림 응답', 'Structured JSON / stream response'), reply=True),
                        msg(1, 0, P('검증된 결과만 화면에 반환', 'Return validated result to UI'), reply=True),
                    ],
                    P('브라우저는 우리 Express API만 호출 — 외부 AI 키와 프롬프트 규칙은 서버에 격리',
                      'The browser only talks to Express; API keys and system prompts stay server-side'),
                )
            ],
        ],
        sources=['https://platform.openai.com/docs/', 'https://ai.google.dev/gemini-api/docs'],
    ),
    slide(
        'guide-openai-gemini-setup',
        P('따라하기: OpenAI · Gemini 연동과 Vercel AI SDK', 'Guide: OpenAI, Gemini, and Vercel AI SDK Setup'),
        P('API 키 발급부터 2026년 Node.js 백엔드 표준 SDK 선택 및 첫 호출까지', 'From API keys to choosing between native SDKs and Vercel AI SDK'),
        'single',
        [
            [
                concepts_block(
                    concept(
                        P('연동 준비 3단계 - 콘솔 키 발급 → 서버 .env 등록 → SDK 패키지 설치',
                          'Three setup steps - issue key, store in server .env, install SDK'),
                        P('개발자가 고정하는 시스템 지시(instructions)와 사용자 입력(prompt)을 항상 분리 전달',
                          'Always separate fixed system instructions from untrusted user input'),
                    ),
                    concept(
                        P('Vercel AI SDK (ai) - 하나의 코드로 OpenAI · Gemini · Claude 모델 교체',
                          'Vercel AI SDK (ai) - one TypeScript interface across OpenAI, Gemini, and Claude'),
                        P('제공사 고유 기능은 공식 SDK, 빠른 풀스택 개발·모델 비교에는 Vercel AI SDK가 대중적',
                          'Use native SDKs for vendor-only features or Vercel AI SDK for portability'),
                    ),
                ),
                table_block(
                    [P('SDK 패키지', 'SDK Package'), P('핵심 호출 함수 (2026)', 'Core Call (2026)'), P('대표 모델 · 환경변수', 'Models & Env Key')],
                    [
                        [P('openai (공식)', 'openai (official)'), P('client.responses.create()', 'client.responses.create()'),
                         P('GPT-6.2 계열 · OPENAI_API_KEY', 'GPT-6.2 family · OPENAI_API_KEY')],
                        [P('@google/genai (공식)', '@google/genai (official)'), P('ai.models.generateContent()', 'ai.models.generateContent()'),
                         P('Gemini 4 계열 · GEMINI_API_KEY', 'Gemini 4 family · GEMINI_API_KEY')],
                        [P('@anthropic-ai/sdk', '@anthropic-ai/sdk'), P('client.messages.create()', 'client.messages.create()'),
                         P('Claude 5.5/5.2 · ANTHROPIC_API_KEY', 'Claude 5.5/5.2 · ANTHROPIC_API_KEY')],
                        [P('ai (Vercel AI SDK)', 'ai (Vercel AI SDK)'), P('generateText() · streamText()', 'generateText() · streamText()'),
                         P('@ai-sdk/openai · @ai-sdk/google 연결', 'Plugs into @ai-sdk/openai & google')],
                    ],
                ),
            ]
        ],
        sources=['https://ai-sdk.dev/docs', 'https://platform.openai.com/docs/', 'https://ai.google.dev/gemini-api/docs'],
    ),
    slide(
        'guide-structured-output',
        P('따라하기: 구조화 출력(Structured Outputs) 구현', 'Guide: Implementing Structured Outputs'),
        P('자연어 대신 앱 코드가 바로 쓸 수 있는 JSON 스키마 응답을 보장하는 방법', 'Guaranteeing type-safe JSON responses your app can render directly'),
        'code',
        [
            [
                concepts_block(
                    concept(
                        P('왜 일반 텍스트 응답은 위험한가 - 말머리·마크다운 혼입으로 JSON 파싱 실패',
                          'Why plain text fails - extra prose or fences break JSON.parse()'),
                        P('프롬프트로 "JSON만 줘"라고 부탁하는 방식은 예외 형식이 섞여 화면 오류 유발',
                          'Prompt-only formatting is brittle and can still break production parsers'),
                    ),
                    concept(
                        P('스키마 강제(Structured Outputs) - 생성 단계에서 지정한 JSON 구조 강제',
                          'Structured Outputs - enforcing a JSON Schema during token generation'),
                        P('OpenAI(text.format + zodResponseFormat) · Gemini(responseSchema) · Vercel AI SDK(Output.object) 지원',
                          'Supported via OpenAI text.format, Gemini responseSchema, and AI SDK Output.object'),
                        P('응답 수신 후에도 서버에서 허용 값 범위 재확인 및 실패 시 기본값 폴백 적용',
                          'Still validate domain rules on the server and provide safe fallbacks'),
                    ),
                )
            ],
            [
                code_block(
                    P('Express + Vercel AI SDK · 맛집 설명에서 태그·요약 JSON 추출', 'Express + Vercel AI SDK · extract tags and summary as JSON'),
                    "import { generateText, Output } from 'ai';\nimport { google } from '@ai-sdk/google';\nimport { z } from 'zod';\n\nconst SummarySchema = z.object({\n  summary: z.string(),\n  tags: z.array(z.string()).max(3)\n});\n\nconst { output } = await generateText({\n  model: google('gemini-2.5-flash'),\n  instructions: '맛집 설명을 한 줄 요약하고 태그 추출',\n  prompt: restaurantDescription,\n  output: Output.object({ schema: SummarySchema })\n});",
                    'javascript',
                    64,
                ),
            ],
        ],
        sources=['https://ai-sdk.dev/docs', 'https://ai.google.dev/gemini-api/docs'],
    ),
    slide(
        'guide-sse-and-rag',
        P('따라하기: SSE 스트리밍과 Supabase pgvector RAG', 'Guide: SSE Streaming and Supabase pgvector RAG'),
        P('체감 응답 속도를 높이는 스트리밍과 내 DB 데이터를 근거로 답하는 RAG 구조', 'Streaming tokens for fast UX and grounding answers in your own database'),
        'split',
        [
            [
                concepts_block(
                    concept(
                        P('SSE 스트리밍 - 생성되는 글자 조각을 실시간으로 흘려보내 대기 체감 단축',
                          'SSE streaming - pushing generated chunks live to cut perceived wait time'),
                        P('전체 답변 완성까지 10초 기다리는 대신 첫 토큰(TTFT)을 1초 내 화면에 표시',
                          'Shows the first tokens immediately instead of blocking on a full response'),
                        P('수십 초 걸리는 대량 분석은 스트리밍 대신 백그라운드 작업 큐로 비동기 분리',
                          'Move long batch jobs to background queues rather than holding HTTP open'),
                    ),
                    concept(
                        P('RAG (검색 증강 생성) - 내 DB에서 관련 정보만 찾아 AI에게 근거로 전달',
                          'RAG - retrieving relevant rows from your DB to ground AI answers'),
                        P('7주차 Supabase(PostgreSQL)에 pgvector 확장을 켜 별도 벡터 DB 없이 구현 가능',
                          'Enable pgvector in Supabase Postgres instead of running a separate vector DB'),
                        P('HNSW 인덱스 · 전문 검색(to_tsvector) · RLS 권한 필터를 SQL 한 번에 결합',
                          'Combine HNSW vector similarity, full-text search, and RLS in SQL'),
                    ),
                )
            ],
            [
                flow_block(
                    [
                        (P('1. 임베딩 적재', '1. Store Embeddings'),
                         P('맛집 소개·리뷰를 임베딩 API로 벡터 변환\nSupabase pgvector 테이블 + HNSW 저장',
                           'Convert restaurant text via embedding API\nStore in Supabase pgvector with HNSW')),
                        (P('2. 유사도 · RLS 검색', '2. Retrieve with RLS'),
                         P('사용자 질문을 벡터로 변환해\n코사인 유사도(<=>) 상위 3~5건 조회',
                           'Embed the user query and fetch top 3–5\nmatching rows filtered by RLS')),
                        (P('3. 근거 주입 · SSE 응답', '3. Ground & Stream'),
                         P('조회한 맛집 정보를 컨텍스트로 전달\n출처와 함께 SSE 스트림으로 화면 출력',
                           'Pass retrieved rows as context and\nstream the cited answer over SSE')),
                    ],
                    P('임베딩 모델 예: OpenAI text-embedding-3-small · Gemini Embeddings — 근거 출처 링크 함께 표시',
                      'Embeddings: OpenAI text-embedding-3-small or Gemini Embeddings — always show sources'),
                )
            ],
        ],
        sources=['https://supabase.com/docs/guides/ai'],
    ),
    slide(
        'guide-ai-cost-safety',
        P('따라하기: AI 기능의 비용 · 지연 · 보안 안전장치', 'Guide: Cost, Latency, and Safety Guardrails'),
        P('실서비스 배포 전 반드시 붙이는 캐싱·모델 티어링·호출 제한·출력 검증', 'Essential controls before shipping an AI feature to real users'),
        'code',
        [
            [
                concepts_block(
                    concept(
                        P('비용과 지연 줄이기 - 경량 모델 우선 · 프롬프트 캐싱 · 출력 토큰 상한',
                          'Controlling cost & speed - fast models first, prompt caching, token caps'),
                        P('단순 요약·태깅은 고속 실속 모델 사용, 긴 반복 지시는 프롬프트 캐싱으로 최대 85~90% 절감',
                          'Use fast tiers for tagging/summaries and prompt caching for long static prefixes'),
                    ),
                    concept(
                        P('남용과 보안 방어 - Rate Limit · 입력 격리 · 안전한 출력 렌더링',
                          'Abuse & security controls - rate limits, input isolation, safe rendering'),
                        P('10주차 원칙 적용: 사용자 제보는 비신뢰 데이터로 격리하고 AI 출력은 React 텍스트로만 표시',
                          'Isolate user inputs from instructions and render AI output as plain React text'),
                    ),
                ),
                table_block(
                    [P('제공자', 'Provider'), P('프롬프트 캐싱 방식', 'Prompt Caching')],
                    [
                        [P('OpenAI', 'OpenAI'), P('긴 접두사 자동 캐싱', 'Automatic prefix caching')],
                        [P('Anthropic', 'Anthropic'), P('cache_control 브레이크포인트 명시', 'Explicit cache_control breakpoints')],
                        [P('Gemini', 'Gemini'), P('서버 측 Context Caching 리소스 등록', 'Explicit Context Caching resources')],
                    ],
                ),
            ],
            [
                code_block(
                    P('Express · AI 엔드포인트 호출 횟수 제한 (express-rate-limit)', 'Express · rate-limiting an AI endpoint'),
                    "import rateLimit from 'express-rate-limit';\n\nconst aiLimiter = rateLimit({\n  windowMs: 15 * 60 * 1000,\n  max: 20,\n  message: { error: '잠시 후 다시 시도' }\n});\n\napp.post(\n  '/api/ai/summarize',\n  isAuthenticated,\n  aiLimiter,\n  handler\n);",
                    'javascript',
                    66,
                ),
                note_block(P('장애 대비: 외부 AI API 타임아웃(AbortController) 및 실패 시 기존 요약·안내 문구 폴백 필수',
                             'Resilience: set request timeouts and return a clean fallback if the AI API fails')),
            ],
        ],
        sources=['https://platform.openai.com/docs/', 'https://docs.anthropic.com/', 'https://ai.google.dev/gemini-api/docs'],
    ),
]
