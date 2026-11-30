"""Chapter 3 body content keyed by the bilingual title outline."""

from ch03_titles import TOPICS
from dsl import (
    P,
    concept,
    concepts_block,
    flow_block,
    msg,
    note_block,
    seq_block,
    slide,
    steps_block,
    table_block,
)

OPENAI_START = 'https://developers.openai.com/api/docs/quickstart'
GEMINI_START = 'https://aistudio.google.com/docs/get-started'
AI_SDK_MODELS = 'https://ai-sdk.dev/docs/foundations/providers-and-models'

REPORT = P(
    '“아주대 정문 근처에 있는 국밥집이에요. 점심에 혼자 식사하기 편했어요.”',
    '“This gukbap restaurant is near Ajou University’s main gate. I felt comfortable eating lunch there on my own.”',
)
SUMMARY = P(
    '아주대 정문 근처에서 혼자 점심 먹기 좋은 국밥집',
    'A gukbap restaurant near Ajou University’s main gate that’s good for a solo lunch',
)

BODIES = {
    'ai-task-selection': dict(
        layout='single',
        columns=[[
            concepts_block(concept(
                P('AI 기능 - 서비스의 작업 일부를 모델에 맡기는 기능',
                  'AI feature - a service feature that delegates part of a task to a model'),
                P('기능을 정할 때 확인할 세 가지 · 입력 자료 · 기대 결과 · 결과를 사용할 사람',
                  'Start with three things: the input, the expected result, and who will use it'),
            )),
            table_block(
                [P('FoodMap에서 필요한 작업', 'FoodMap task'), P('받는 데이터', 'Input'),
                 P('사용자에게 보여줄 결과', 'Result shown to the user')],
                [
                    [P('긴 제보에서 핵심 추리기 · AI 요약', 'Summarize a restaurant submission · AI'),
                     REPORT, SUMMARY],
                    [P('정오에 영업하는 식당 찾기 · 데이터베이스 조회', 'Find restaurants open at noon · Database query'),
                     P('식당별로 기록된 영업시간', 'Stored opening hours for each restaurant'),
                     P('정오가 영업시간에 포함되는 식당 목록', 'Restaurants whose opening hours include noon')],
                ],
            ),
            note_block(P('FoodMap 가상 사례 · 관리자는 요약 초안과 원문을 함께 보고 게시 여부를 결정',
                         'Hypothetical FoodMap example · The moderator reviews the draft alongside the original before deciding whether to publish')),
        ]],
        note='아주 국밥과 제보 내용은 가상 사례. 요약은 응답 예시이며 실제 모델 호출의 결과가 아니다.',
    ),
    'server-side-ai-request': dict(
        layout='visual',
        columns=[
            [
                concepts_block(
                    concept(
                        P('AI API - 프로그램이 외부 모델에 작업을 요청하고 결과를 받는 접점',
                          'AI API - an interface a program uses to request work from a model and receive the result'),
                        P('서버에서 요약 기능을 쓸 수 있는 사용자와 전송할 자료의 범위를 먼저 확인',
                          'The server checks who can use the feature and what data can be sent'),
                    ),
                    concept(
                        P('API 키 - 모델 제공사가 우리 서버의 호출을 확인하는 비밀 값',
                          'API key - a secret credential the provider uses to authenticate API requests from our server'),
                        P('서버 환경변수에 보관 · 브라우저에 제공하는 JavaScript에는 포함 금지',
                          'Keep the key in the server environment and out of JavaScript sent to the browser'),
                    ),
                ),
            ],
            [
                seq_block(
                    [P('브라우저', 'Browser'), P('우리 서버', 'Our server'), P('모델 제공사', 'AI provider')],
                    [
                        msg(0, 1, P('제보 요약 요청', 'Request a summary')),
                        msg(1, 2, P('API 키 + 요약에 필요한 원문', 'API key + submission text'), focus=True),
                        msg(2, 1, P('요약 문장', 'Summary text'), reply=True),
                        msg(1, 0, P('화면에 표시할 결과', 'Summary text'), reply=True),
                    ],
                ),
            ],
        ],
        sources=['https://developers.openai.com/api/docs/guides/production-best-practices',
                 'https://aistudio.google.com/docs/api-key'],
    ),
    'ai-model-selection': dict(
        layout='split',
        columns=[
            [
                concepts_block(
                    concept(
                        P('모델 제공사 - 모델에 접근할 API를 운영하는 곳',
                          'Provider - the organization that operates the API'),
                        P('OpenAI와 Google은 제공사의 예', 'OpenAI and Google are examples of providers'),
                    ),
                    concept(
                        P('AI 모델 - 요청의 입력을 처리해 결과를 만드는 대상',
                          'AI model - the system that processes the input and produces an output'),
                        P('모델 ID는 제공사 API에서 호출할 모델을 지정하는 이름',
                          'The model ID identifies which model to call through the provider’s API'),
                    ),
                ),
            ],
            [
                table_block(
                    [P('선택 기준', 'Criterion'), P('요약 기능에서 확인할 내용', 'What to check for summarization')],
                    [
                        [P('지원 입력과 결과', 'Input and output support'),
                         P('한국어 제보를 받아 요약 문장 생성', 'Accepts a Korean-language submission and returns a summary')],
                        [P('결과 품질', 'Quality'),
                         P('같은 제보를 넣었을 때 핵심 사실 유지 · 원문에 없는 정보 추가 여부',
                           'Preserves key facts and avoids adding details absent from the test input')],
                        [P('응답 시간과 비용', 'Latency and cost'),
                         P('같은 길이의 제보 여러 건으로 응답 시간을 재고 모델별 요금 확인',
                           'Measure latency with inputs of similar length and check each model’s rates')],
                    ],
                ),
            ],
        ],
        sources=['https://developers.openai.com/api/docs/guides/model-selection',
                 'https://aistudio.google.com/docs/models'],
    ),
    'first-ai-api-call': dict(
        layout='split',
        columns=[
            [
                steps_block(
                    (P('시작 예제 선택', 'Find a quickstart example'),
                     P('Node.js 등 서버 실행 환경에 맞는 언어 예제 확인',
                       'Choose an example for your language and runtime, such as JavaScript on Node.js')),
                    (P('실행 조건 확인', 'Check requirements'),
                     P('계정의 API 접근 · 요금 조건 · SDK 설치 · 서버의 키 설정 · 모델 ID',
                       'API access, billing, SDK installation, server-side key setup, and model ID')),
                    (P('서버에서 한 건 호출', 'Send one test request'),
                     P('가상 제보 한 건으로 요약 문장 확인 → 성공 후 서비스 요청 처리 코드에 연결',
                       'Check the summary for a sample submission before integrating the call')),
                ),
            ],
            [
                concepts_block(concept(
                    P('SDK - 코드에서 API를 호출하도록 돕는 라이브러리',
                      'SDK - a library that helps your code call an API'),
                    P('선택한 SDK의 설치·키 설정·호출 예제를 한 문서에서 확인',
                      'Follow the same SDK documentation for installation, key setup, and the call'),
                )),
                dict(kind='resource-link', url=OPENAI_START,
                     label=P('OpenAI 개발자 시작 문서', 'OpenAI developer quickstart'),
                     detail=P('JavaScript에서 OpenAI 공식 SDK로 첫 호출', 'First call with the official OpenAI JavaScript SDK')),
                dict(kind='resource-link', url=GEMINI_START,
                     label=P('Gemini API 시작 문서', 'Gemini API getting started'),
                     detail=P('JavaScript에서 Google 공식 SDK로 첫 호출', 'First call with the Google Gen AI SDK for JavaScript')),
                dict(kind='resource-link', url=AI_SDK_MODELS,
                     label=P('Vercel AI SDK 제공사·모델 문서', 'Vercel AI SDK providers and models'),
                     detail=P('여러 제공사를 공통 호출 방식으로 연결할 때 참고',
                              'Use this path when you want a common interface for multiple providers')),
            ],
        ],
        sources=[OPENAI_START, GEMINI_START, AI_SDK_MODELS],
    ),
    'ai-request-structure': dict(
        layout='single',
        columns=[[
            table_block(
                [P('요청에 담는 값', 'Request element'), P('역할', 'Role'), P('제보 요약 예시', 'Summarization example')],
                [
                    [P('모델 ID', 'Model ID'), P('요청을 처리할 모델 지정', 'Selects the model'),
                     P('제공사 문서에서 확인한 모델의 ID', 'A model ID from the provider’s documentation')],
                    [P('작업 지시', 'Task instructions'), P('수행할 작업과 결과 조건 지정', 'Sets the task and output requirements'),
                     P('“원문에 있는 사실만 한 문장으로 요약할 것.”',
                       '“Summarize the submission in one sentence using only facts from the original.”')],
                    [P('입력 자료', 'Input data'), P('모델이 읽고 처리할 실제 데이터', 'Supplies the material the model processes'), REPORT],
                ],
            ),
            note_block(P('제보에 포함된 문장도 처리할 자료로 전달 · 게시와 승인 권한은 서비스 서버와 관리자에게 유지',
                         'Pass the submission as input data. The server and moderator control approval and publication')),
        ]],
        sources=['https://developers.openai.com/api/docs/guides/text',
                 'https://aistudio.google.com/docs/text-generation'],
        note='10주차 FoodMap 읽기 전용 요약기와 연계. 지시와 입력을 분리하는 구성은 그 자체로 악성 지시를 차단하지 않는다.',
    ),
    'ai-response-format': dict(
        layout='split',
        columns=[
            [
                concepts_block(concept(
                    P('응답 스키마 - 앱이 받을 필드 이름과 값의 타입을 정하는 규칙',
                      'Response schema - the field names and value types the app expects'),
                    P('화면에 따로 표시할 값은 항목별로 지정 · 요약은 문자열 · 태그는 문자열 배열',
                      'Use a string for summary and an array of strings for tags'),
                    P('서버에서 받은 결과의 형식을 확인한 뒤 화면의 각 칸에 연결',
                      'Check the response format on the server before mapping it to the UI'),
                )),
                note_block(P('“무료주차”는 태그 형식에 맞아도 제보에 근거가 없는 정보',
                             '“Free parking” fits the tag format, but the submission does not mention it')),
            ],
            [
                table_block(
                    [P('응답 형태', 'Response type'), P('제보 요약 결과 예시', 'Example result')],
                    [
                        [P('일반 텍스트', 'Plain text'), SUMMARY],
                        [P('구조화 출력 · summary', 'Structured output · summary'), SUMMARY],
                        [P('구조화 출력 · tags', 'Structured output · tags'),
                         P('["국밥", "혼밥"]', '["gukbap", "solo dining"]')],
                    ],
                ),
            ],
        ],
        sources=['https://developers.openai.com/api/docs/guides/structured-outputs',
                 'https://aistudio.google.com/docs/structured-output'],
        note='샘플 출력은 설명용으로 작성했으며 실제 호출 결과가 아니다. 형식을 따르는 응답과 사실에 맞는 응답은 별도 기준으로 검토한다.',
    ),
    'ai-request-failure': dict(
        layout='single',
        columns=[[
            table_block(
                [P('발생 상황', 'Situation'), P('서버 처리', 'Server behavior'), P('관리자 화면', 'Moderator screen')],
                [
                    [P('입력 누락 또는 길이 초과', 'Missing or overly long input'),
                     P('모델 호출 전에 잘못된 입력을 거절', 'Reject the input before calling the model'),
                     P('수정할 입력 기준 안내', 'Show what needs to be corrected')],
                    [P('응답 시간 초과', 'Response timeout'),
                     P('정해 둔 시간에 요청 대기 종료', 'Stop waiting at the configured deadline'),
                     P('원문 유지 · 잠시 후 재시도 안내', 'Keep the original visible and suggest trying again later')],
                    [P('응답 형식 불일치', 'Unexpected response format'),
                     P('형식 확인을 통과하지 못한 결과를 폐기', 'Discard output that fails format validation'),
                     P('원문 유지 · 요약을 표시할 수 없다는 안내', 'Keep the original visible and show that the summary is unavailable')],
                ],
            ),
            note_block(P('키나 모델 설정 오류는 서버 로그에서 확인 · 사용자 화면에는 기능 상태만 표시',
                         'Log API errors server-side to diagnose authentication or model configuration issues · Show the feature status in the UI')),
        ]],
        sources=['https://developers.openai.com/api/docs/guides/production-best-practices',
                 'https://developers.openai.com/api/docs/guides/structured-outputs'],
    ),
    'ai-usage-and-cost': dict(
        layout='split',
        columns=[
            [
                concepts_block(concept(
                    P('토큰 - 모델이 텍스트를 처리할 때 나누는 단위',
                      'Token - a unit a model uses to process text'),
                    P('토큰 단위 요금은 요청의 입력량과 출력량에 각각 해당 모델의 단가를 적용',
                      'With token-based billing, input and output are charged at their respective model rates'),
                        P('서비스 전체 사용량에는 재시도처럼 같은 작업을 반복 호출한 사용량도 포함',
                      'Total usage also includes repeated calls for the same task, such as retries'),
                )),
            ],
            [
                table_block(
                    [P('사용량이 늘어나는 상황', 'What increases usage'), P('서버에서 정할 제한', 'Control to apply on the server')],
                    [
                        [P('긴 제보 원문을 그대로 전송', 'Very long submissions'),
                         P('허용 입력 길이', 'Maximum input length')],
                        [P('필요 이상으로 긴 요약 생성', 'Summaries longer than needed'),
                         P('최대 출력 토큰 수', 'Maximum output tokens')],
                        [P('같은 제보의 요약 버튼을 반복 클릭', 'Repeated summary requests for the same submission'),
                         P('처리 중 중복 요청 차단 · 일정 시간 내 호출 횟수 제한',
                           'Block duplicate requests while processing and limit calls per time window')],
                    ],
                ),
            ],
        ],
        sources=['https://developers.openai.com/api/docs/pricing', 'https://aistudio.google.com/docs/pricing'],
    ),
    'ai-response-streaming': dict(
        layout='single',
        columns=[[
            table_block(
                [P('긴 답변이 진행되는 시점', 'When the answer is generated'),
                 P('완료 후 한 번에 표시', 'Show the complete answer'),
                 P('도착한 부분부터 표시', 'Show parts as they arrive')],
                [
                    [P('첫 조각 도착', 'First chunk arrives'), P('로딩 표시', 'Loading'),
                     P('“아주대 정문 근처에는…”', '“Near Ajou University’s main gate…”')],
                    [P('다음 조각 도착', 'Next chunk arrives'), P('로딩 표시', 'Loading'),
                         P('“아주대 정문 근처에는 혼자 먹기 좋은…”', '“Near Ajou University’s main gate, you can eat on your own at…”')],
                    [P('응답 완료', 'Response completes'), P('전체 답변 표시', 'Full answer visible'),
                     P('전체 답변 표시', 'Full answer visible')],
                ],
            ),
            concepts_block(concept(
                P('SSE - 서버가 스트리밍 HTTP 응답으로 브라우저에 이벤트를 보내는 방식',
                  'Server-Sent Events (SSE) - server-to-browser events over a streaming HTTP response'),
                P('전체 답변이 준비되기 전에 도착한 부분부터 읽을 수 있음',
                  'Streaming lets users start reading before the full response is ready'),
            )),
            note_block(P('FoodMap의 한 줄 요약처럼 짧은 결과는 완성된 뒤 한 번에 표시해도 충분',
                         'A short result such as the FoodMap summary can be shown when it is complete')),
        ]],
        sources=['https://developers.openai.com/api/docs/guides/streaming-responses',
                 'https://html.spec.whatwg.org/multipage/server-sent-events.html'],
    ),
    'ai-retrieval-augmented-generation': dict(
        layout='single',
        columns=[[
            concepts_block(concept(
                P('RAG (Retrieval-Augmented Generation · 검색 증강 생성) - 답변에 필요한 자료를 찾아 모델의 입력에 더하는 방식',
                  'RAG - generating an answer with context retrieved from a data source'),
                P('서버는 질문을 받은 뒤 데이터베이스나 문서에서 사용자가 볼 수 있는 자료를 검색',
                  'When a question arrives, the server searches databases or documents the user can access'),
                P('찾은 자료는 그 질문에 답하는 동안 모델이 참고할 근거로 사용',
                  'Retrieved context grounds the answer in the source material'),
            )),
            note_block(P('FoodMap 질문 예시 · “아주대 정문 근처에서 혼밥하기 좋은 곳은?”',
                         'Sample FoodMap question · “Where can I eat on my own near Ajou University’s main gate?”')),
            flow_block([
                (P('검색 · 식당 기록 조회', 'Retrieve · Find a record'),
                 P('공개 기록에서 ‘아주 국밥’ 조회\n위치 · 아주대 정문 근처\n제보 · 혼자 점심 먹기 편했음',
                   'Public record for Ajou Gukbap\nLocation · Near the university’s main gate\nSubmission · Comfortable for a solo lunch')),
                (P('보강 · 모델 입력 구성', 'Augment · Add the record'),
                 P('사용자 질문 + 조회한 식당 기록\n개발자 지시 · “기록에 근거해 답할 것”',
                   'User question + retrieved restaurant record\nInstruction · “Answer using only what the record supports”')),
                (P('생성 · 답변과 출처 표시', 'Generate · Answer with a source'),
                 P('“정문 근처 아주 국밥은 혼자 점심 먹기 편했다는 제보가 있어요.”\n출처 · 서버가 조회한 ‘아주 국밥’ 상세 페이지',
                   '“A FoodMap contributor found Ajou Gukbap near the main gate comfortable for a solo lunch.”\nSource · The FoodMap detail page from the retrieved record')),
            ]),
            note_block(P('답할 근거가 부족하면 · “FoodMap에서 확인할 수 있는 정보가 부족해요.”',
                         'If the records do not support an answer · “FoodMap does not have enough information to answer this question.”')),
        ]],
        sources=['https://learn.microsoft.com/en-us/azure/search/retrieval-augmented-generation-overview',
                 'https://supabase.com/docs/guides/ai/semantic-search'],
        note='가상 FoodMap 식당 기록과 제보를 사용한 설계 예시. 답변과 출처는 예상 화면이다. 의미가 비슷한 문서를 찾을 때는 Supabase pgvector의 벡터 검색을 고려할 수 있다.',
    ),
    'ai-rag-implementation': dict(
        layout='split',
        columns=[
            [
                steps_block(
                    (P('검색할 기록 준비', 'Choose what to search'),
                     P('공개 식당 정보와 승인된 제보에서 식당 ID·위치·혼밥 태그·제보 문장을 조회할 수 있게 구성',
                       'Make the restaurant ID, location, solo-dining tag, and submission text available from public records and approved submissions')),
                    (P('서버에서 SQL 조회', 'Query the records on the server'),
                     P('사용자가 고른 ‘정문 근처’·‘혼밥’ 조건을 SQL에 적용 · 일치하는 공개 기록이 없으면 안내 응답으로 종료',
                       'Use the selected “near the main gate” and “solo dining” filters in SQL. Return a message if no public records match')),
                    (P('답변과 상세 링크 반환', 'Return the answer and detail links'),
                     P('질문과 관련 제보를 모델에 전달 · 서버는 조회한 식당 ID로 상세 페이지 링크를 생성',
                       'Send the question and matching submissions to the model. Build detail-page links on the server from the retrieved IDs')),
                ),
            ],
            [
                concepts_block(
                    concept(
                        P('검증 - 검색 결과와 모델 답변을 각각 확인',
                          'Verification - check retrieval and the model’s answer separately'),
                        P('검색 결과에 조건을 충족하는 공개 기록만 포함됐는지 확인',
                          'Check that all retrieved records are public and match the filters'),
                        P('답변의 내용과 링크가 조회한 기록에 근거하는지 확인',
                          'Check each claim against the retrieved records and each link against the retrieved sources'),
                        P('공개 기록 일치 · 일치 기록 없음 · 비공개 기록만 일치하는 경우를 각각 시험',
                          'Test a public match, no match, and a match the user cannot access'),
                    ),
                    concept(
                        P('벡터 검색 - 표현이 달라도 의미가 가까운 자료를 찾는 방식',
                          'Vector search - find related passages even when the wording differs'),
                        P('조건이나 키워드 검색에서 관련 제보가 자주 빠질 때 검토',
                          'Consider it when filters or keywords often miss relevant submissions'),
                        P('같은 임베딩 모델로 질문과 자료를 숫자 벡터로 변환해 비교',
                          'Use the same embedding model to turn questions and source text into comparable vectors'),
                    ),
                ),
            ],
        ],
        sources=['https://www.postgresql.org/docs/current/tutorial-select.html',
                 'https://supabase.com/docs/guides/ai/rag-with-permissions',
                 'https://supabase.com/docs/guides/ai/semantic-search',
                 'https://supabase.com/docs/guides/ai/automatic-embeddings'],
        note='FoodMap의 가상 구현 절차. 긴 문서는 문단 단위로 나눌 수 있다. 원문이 수정되면 검색용 자료와 임베딩을 갱신하고, 삭제되면 함께 제거한다.',
    ),
    'first-ai-feature-design': dict(
        layout='single',
        columns=[[
            table_block(
                [P('설계 항목', 'Design item'), P('내 프로젝트에서 정할 내용', 'What to write for your project')],
                [
                    [P('사용자와 입력', 'User and input'),
                     P('누가 어떤 작업에 AI를 쓰는지 · 서버가 모델에 보낼 자료 예시 한 건',
                       'Who needs AI for which task, and one example of what your server will send')],
                    [P('기대 결과', 'Expected result'),
                     P('사용자가 보게 될 결과의 예 · 그 결과가 알맞다고 판단할 기준 한 가지',
                       'An example of what the user will see and one criterion for judging it')],
                    [P('첫 호출 예제', 'Quickstart example'),
                     P('선택한 제공사와 서버 언어 · 공식 문서의 예제 링크',
                       'Your provider, server-side language and runtime, and a link to the official quickstart')],
                    [P('실패 시 화면', 'Failure state'),
                     P('모델의 답을 못 받았을 때 화면에 남길 자료와 안내 문구',
                       'What users still see and what message appears if the AI output is unavailable')],
                ],
            ),
            note_block(P('추가 요구가 있다면 한 줄로 작성 · 먼저 보여줄 답변이 필요한지 · 서비스 자료를 찾아 답해야 하는지',
                         'If your project has another requirement, note whether you need streaming or retrieval from your own data')),
        ]],
    ),
}

SLIDES = [slide(ident, title, lead, **BODIES[ident]) for ident, title, lead in TOPICS]
