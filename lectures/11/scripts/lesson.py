"""Week 11 lecture source combining all 4 chapters (23 content slides + 4 chapter covers)."""

from chapters import CHAPTER_SLIDES, SUBTITLE, WEEK
from ch01_domain import SLIDES as CH01
from ch02_search import SLIDES as CH02
from ch03_ai import SLIDES as CH03
from ch04_monetization import SLIDES as CH04

SLIDES = [
    CHAPTER_SLIDES[0],
    *CH01,
    CHAPTER_SLIDES[1],
    *CH02,
    CHAPTER_SLIDES[2],
    *CH03,
    CHAPTER_SLIDES[3],
    *CH04,
]
