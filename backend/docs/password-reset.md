# Відновлення пароля — інтеграція з frontend

API для модальних вікон **Restore password** і **New password** (ТЗ, Backend, розділ 7 «MVP2»).
Інтерактивна документація: `/api/docs`, розділ **Auth**.

| Дія | Метод і шлях | Тіло запиту |
|---|---|---|
| Запросити лист | `POST /api/auth/password/forgot` | `{ "email": string }` |
| Встановити новий пароль | `POST /api/auth/password/reset` | `{ "token": string, "password": string }` |

Обидві кінцеві точки публічні: cookie авторизації не потрібна.

## Сценарій

1. Користувач вводить email у вікні Restore password → `POST /password/forgot`.
2. Після `200` frontend показує вікно «Лист відправлено».
3. Користувач відкриває посилання з листа:
   `{FRONTEND_URL}{PASSWORD_RESET_PATH}?token=<токен>`,
   типово `http://localhost:5173/reset-password?token=...`.
4. Сторінка за цією адресою читає `token` з URL і показує вікно New password.
5. Користувач вводить новий пароль → `POST /password/reset`.
6. Після `200` frontend відкриває форму логіну. Автоматичного входу немає: cookie не встановлюється.

> `/reset-password` — маршрут, який уже є у `frontend/src/main.js`. Якщо сторінка матиме
> іншу адресу, достатньо змінити `PASSWORD_RESET_PATH` у `.env` backend, код міняти не треба.

## POST /api/auth/password/forgot

```json
{ "email": "andrii@example.com" }
```

| Статус | Коли | Тіло |
|---|---|---|
| `200` | Email має правильний формат | `{ "message": "If this email is registered, a password reset link has been sent" }` |
| `400` | Email порожній або некоректний | `{ "message": "Validation error", "errors": [...] }` |

- Відповідь `200` **однакова для зареєстрованих і незареєстрованих email**, щоб за нею не можна
  було дізнатися, хто має акаунт. Не показуйте повідомлення на зразок «такого користувача немає».
- Лист надсилається у фоні, тому `200` не гарантує доставку. Варто дати кнопку «Надіслати ще раз».
- Регістр літер в email не має значення.

## POST /api/auth/password/reset

```json
{ "token": "<token з URL>", "password": "newsecret123" }
```

| Статус | Коли | Тіло |
|---|---|---|
| `200` | Пароль змінено | `{ "message": "Password has been reset" }` |
| `400` | Токен недійсний, прострочений або вже використаний | `{ "message": "Invalid or expired reset token" }` |
| `400` | Пароль коротший за 8 або довший за 64 символи, або бракує поля | `{ "message": "Validation error", "errors": [...] }` |

Обидві помилки мають статус `400`, тому розрізняйте їх за `message`:

- `Invalid or expired reset token` → запропонувати надіслати лист повторно;
- `Validation error` → підсвітити поле. Його назва — останній елемент `errors[].loc`,
  наприклад `["body", "password"]`.

Неочікувана помилка сервера для обох точок: `500`, `{ "message": "Internal server error" }`.

### Властивості токена

- Діє `PASSWORD_RESET_EXPIRE_MINUTES` хвилин (типово 30).
- Одноразовий: після зміни пароля всі раніше надіслані посилання перестають діяти.
- Декілька запитів `forgot` поспіль дають декілька посилань; усі чинні, доки не використано одне з них.
- Сесії, відкриті до зміни пароля, не завершуються, а діють до кінця свого терміну.

## Приклад (Vanilla JS)

```js
const API_URL = 'http://localhost:8000';

async function post(path, body) {
  const response = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data;
}

// Вікно Restore password
await post('/api/auth/password/forgot', { email });

// Вікно New password
const token = new URLSearchParams(window.location.search).get('token');
await post('/api/auth/password/reset', { token, password });
```

## Локальна перевірка без пошти

Якщо `SMTP_HOST` у `backend/.env` порожній, лист не відправляється, а друкується в консолі
сервера разом із посиланням — його можна скопіювати в браузер. Для реальної відправки заповніть
`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`, `SMTP_USE_TLS`.
На продакшні SMTP має бути налаштований, інакше посилання потраплятимуть у логи.

CORS дозволяє запити лише з адреси, вказаної у `FRONTEND_URL`.
