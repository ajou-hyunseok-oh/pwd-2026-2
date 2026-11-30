"""Build the bilingual final exam announcement as one content slide."""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT.parent / 'authoring'))
from deck_builder import build

TITLE = ('기말고사 시험계획', 'Final Exam Plan')
SLIDE = dict(
    id='final-exam',
    title=TITLE,
    lead=('두 회차 중 참석 가능한 일정에 1회 응시', 'Attend one of the two sessions at the time that works for you'),
    layout='split',
    columns=[
        [dict(
            kind='table',
            head=[('회차', 'Session'), ('날짜', 'Date'), ('시험 시간', 'Exam Time')],
            rows=[
                [('1회차', 'Session 1'), ('12월 14일(월)', 'Mon, Dec 14'), ('19:30–20:30', '7:30–8:30 PM')],
                [('2회차', 'Session 2'), ('12월 21일(월)', 'Mon, Dec 21'), ('16:30–17:30', '4:30–5:30 PM')],
            ],
        )],
        [dict(
            kind='concepts',
            items=[
                dict(
                    term=('시험 내용 - 프로젝트 최종보고서 작성', 'Exam Task - Write Your Final Project Report'),
                    details=[
                        ('본인이 진행한 프로젝트를 바탕으로 제시된 템플릿에 맞춰 작성',
                         'Use the provided template to report on the project you worked on'),
                        ('시험 답안으로 프로젝트 최종보고서 제출을 갈음',
                         'Your exam response counts as your final project report submission'),
                    ],
                ),
                dict(
                    term=('작성 방법 - 시험장에서 1시간 동안 작성', 'Writing Conditions - One Hour In Person'),
                    details=[
                        ('현장에서 제공하는 답안지에 반드시 작성', 'Write your report on the answer sheet provided at the exam'),
                    ],
                ),
            ],
        )],
    ],
)

if __name__ == '__main__':
    build(ROOT, None, TITLE, [SLIDE], supplement='FINAL EXAM')
