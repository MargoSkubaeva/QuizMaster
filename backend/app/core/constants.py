from enum import Enum


class AgeGroup(str, Enum):
    ADULTS = "adults"
    CHILDREN = "children"


class QuestionType(str, Enum):
    TRUE_FALSE = "true-false"
    FULL_TEXT = "full-text"


ADULTS_CATEGORIES: list[str] = [
    "Science",
    "History",
    "Geography",
    "Technology",
    "Literature",
    "Movies and TV",
    "Music",
    "Sports",
    "Art",
    "General knowledge",
]

CHILDREN_CATEGORIES: list[str] = [
    "Animals",
    "Fairy tales",
    "Cartoons",
    "Nature",
    "Space",
    "Math for kids",
    "Colors and shapes",
    "Sports",
    "Music",
    "General knowledge",
]


class QuizCollectionType(str, Enum):
    ADULTS = "adults"
    CHILDREN = "children"
    BOTH = "both"


class QuizSort(str, Enum):
    POPULAR = "popular"
    LATEST = "latest"


QUIZ_LIST_MIN_LIMIT = 4
QUIZ_LIST_MAX_LIMIT = 8
QUIZ_LIST_DEFAULT_LIMIT = 4


# Обмеження полів користувача (відповідають валідації форм у ТЗ)
USER_NAME_MIN_LENGTH = 1
USER_NAME_MAX_LENGTH = 32
USER_PASSWORD_MIN_LENGTH = 8
USER_PASSWORD_MAX_LENGTH = 64
