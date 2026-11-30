# 11회차 자료 · 챕터별 자료 정리 및 슬라이드 하네스

2026학년도 2학기 11주차(`도메인 연결 · 검색최적화·분석 · AI 연동 · 수익화`)의 챕터별 자료 수집 문서와 슬라이드 작성·검증 하네스입니다. **표지 1장 + 챕터 표지 4장 + 본문 33장(총 38장)** 전체 슬라이드를 `scripts/` 모듈에서 생성합니다.

## 챕터별 자료 수집·정리 문서

- [강의 슬라이드 설계서 (38장 · 개념 설명과 실제 활용)](slide-design.md)
- [강의 준비안 요약](lecture-plan.md)
- [Chapter 01 · 도메인 구입과 실서비스 연결](ch01-domain-connection.md)
- [Chapter 02 · 검색 노출과 방문 분석](ch02-search-and-analytics.md)
- [Chapter 03 · AI 모델(OpenAI·Gemini) 서비스 연동](ch03-ai-service-integration.md)
- [Chapter 04 · 웹 서비스 수익화: Google AdSense와 온라인 결제](ch04-monetization-ads-payments.md)
- [통합 기술 조사 원문](topic-research.md)

## 구성 파일

- `../scripts/chapters.py`: 주차(`WEEK = 11`), 표지 부제(`SUBTITLE`), 4개 챕터 표지(`CHAPTER_SLIDES`) 원본
- `../scripts/lesson.py`: 덱 구성 원본 (`SLIDES`, 챕터 표지 4장 + `ch01_domain.py`~`ch04_monetization.py` 본문 33장 = 표지 포함 38장)
- `../scripts/ch03_titles.py`: 3장 한·영 제목과 부제 원본. `ch03_ai.py` 본문과 [제목 검토용 덱](../chapter-03-titles/index.html)에 공통 적용
- `../scripts/dsl.py`: 한·영 쌍(`P`), 단원(`chapter`), 본문(`slide`), 개념(`concepts_block`), 표(`table_block`), 코드(`code_block`), 단계(`steps_block`), 그림(`figure_block`), 도식(`flow_block`, `seq_block`, `branches_block`, `note_block`, `row_block`) 작성 도우미
- `../scripts/resource_blocks.py`: Week 11 편집 가능 도식(`.w11-*`) 렌더러
- `../scripts/build-slides.py`: [공통 생성기](../../authoring/deck_builder.py)를 호출해 `../index.html`, `../lecture-content.js`, `slide-map.json`을 생성하고 `--check`로 일치 여부를 검사하는 진입점
- `../resources.css` · `../body.css`: 공용 `web-deck.css`·`authoring.css` 위에 적용하는 Week 11 도식·레이아웃 기본 스타일
- `../scripts/check-slides.cjs`: 공용 Playwright 화면 검사(`authoring-layout.cjs`) 실행 진입점

## 작성 및 검증 명령

저장소 루트에서 실행합니다. 본문 장수가 바뀌면 [공용 검증기](../../../packages/web-deck/tests/validate.cjs)의 11주차 슬라이드 장수도 함께 갱신합니다.

```sh
# 슬라이드 재생성 및 일치 확인
python lectures/11/scripts/build-slides.py
python lectures/11/scripts/build-slides.py --check

# 코드 블록 서식 정리 및 검사
node packages/web-deck/scripts/code-examples.cjs --write --lecture 11
node packages/web-deck/scripts/code-examples.cjs --check --lecture 11

# 공용 정적·작성 하네스 검사
npm test --prefix packages/web-deck

# 발표·인쇄·모바일 화면 검사 (저장소 루트 HTTP 서버 및 Playwright 필요)
python -m http.server 4305
PLAYWRIGHT_PATH=/path/to/playwright node lectures/11/scripts/check-slides.cjs
```

## 참고 문서

- [작성 하네스](../../authoring/README.md)
- [공통 작성 틀과 블록 사용법](../../authoring/scaffolds.md)
- [표지 공통 형식](../../authoring/cover.md)
- [1개념 1슬라이드](../../authoring/one-concept.md)
- [개념 설명 본문 작성](../../authoring/body-explanation.md)
