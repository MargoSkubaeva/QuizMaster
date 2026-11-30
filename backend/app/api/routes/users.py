from fastapi import APIRouter, Depends, status

from app.api.deps import get_current_user
from app.models.user import User
from app.schemas.user import UserResponse

router = APIRouter(prefix="/api/users", tags=["Users"])


@router.get(
    "/current",
    response_model=UserResponse,
    status_code=status.HTTP_200_OK,
    summary="Отримати поточного користувача",
    description=(
        "Приватна кінцева точка. Повертає дані авторизованого користувача. "
        "Фронтенд викликає її при завантаженні, щоб дізнатися, чи є активна сесія."
    ),
    responses={401: {"description": "Користувач не авторизований"}},
)
def get_current(current_user: User = Depends(get_current_user)):
    return current_user
