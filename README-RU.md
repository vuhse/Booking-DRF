# Booking DRF

**API на Django REST Framework и React-интерфейс для бронирования ресурсов.**

[English version](README.md)

Booking DRF — приложение для каталога ресурсов и управления бронированиями. В репозитории находятся API на Django REST Framework и приложение на React в каталоге frontend/.

## Возможности

- Регистрация, вход, обновление и завершение JWT-сессии.
- Просмотр активных ресурсов, создание ресурсов и управление бронированиями.
- Обычный пользователь видит свои бронирования; staff-пользователь видит все.
- Запрет пересекающихся бронирований ресурса со статусом pending или confirmed.
- Пагинация, ограничение частоты запросов и OpenAPI-схема.
- Адаптивные React-страницы каталога, карточки ресурса, аутентификации, бронирований и форм ресурсов с сохранением светлой или тёмной темы.
- Навигация и диалоги с поддержкой клавиатуры, проверка полей форм и возможность повторить неудачную загрузку.

## Технологии

- Python 3.12+, Django 6.1, Django REST Framework 3.18
- PostgreSQL и Simple JWT
- React 18, Vite, React Router и обычный CSS

## Локальный запуск в Windows

### Backend

Установите PostgreSQL и создайте базу данных с пользователем. Затем установите зависимости Python и подготовьте корневой файл .env:

    py -m venv .venv
    .venv\Scripts\Activate.ps1
    pip install -r requirements.txt
    Copy-Item .env.example .env

Укажите в .env секретный ключ и параметры подключения к базе:

    SECRET_KEY=замените-на-длинный-случайный-секрет
    DB_NAME=booking_db
    DB_USER=booking_user
    DB_PASSWORD=пароль-пользователя-базы
    DB_HOST=127.0.0.1
    DB_PORT=5432

Примените миграции и запустите Django:

    python manage.py migrate
    python manage.py runserver 127.0.0.1:8000

API будет доступно по адресу http://127.0.0.1:8000/.

### Начальные данные

Создайте администратора:

    python manage.py createsuperuser

Войдите на http://127.0.0.1:8000/admin/ и добавьте типы ресурсов. Типы управляются через Django Admin, так как отдельного API endpoint для них нет. Новая база не содержит ресурсов: добавьте ресурсы, прежде чем бронировать их через каталог.

### Frontend

Установите Node.js LTS вместе с npm. Во втором терминале выполните:

    cd frontend
    npm install
    npm run dev

Откройте адрес Vite из вывода команды, обычно http://localhost:5173/. Vite перенаправляет запросы /api в Django на http://127.0.0.1:8000, поэтому для локальной разработки CORS настраивать не нужно.

Поиск в каталоге можно открыть сочетанием Ctrl+K (Command+K в macOS). Результаты поиска зависят от настройки поисковых полей в API; фильтры статусов бронирования применяются только к загруженной странице.

Проверки фронтенда:

    npm run lint
    npm run build

По умолчанию frontend использует VITE_API_URL=/api; настройка описана в frontend/.env.example. Для production разместите frontend на том же домене, что и Django, или настройте веб-сервер для проксирования /api в Django.

## Запуск всего приложения через Docker Compose

Установите Docker Desktop и создайте корневой файл .env по инструкции выше. Укажите SECRET_KEY, DB_NAME, DB_USER и DB_PASSWORD. Compose запустит PostgreSQL, применит миграции Django, а затем поднимет API и React/Vite frontend:

    docker compose up --build

Frontend будет доступен по адресу http://localhost:5173/, API — http://localhost:8000/. Создайте администратора в другом терминале:

    docker compose exec backend python manage.py createsuperuser

Затем войдите в Django Admin по адресу http://localhost:8000/admin/ и добавьте типы ресурсов. Данные PostgreSQL хранятся в томе postgres_data. В контейнерах используются серверы для разработки; для публикации настройте production-серверы и параметры.

### Запуск только контейнера Django

Корневой Dockerfile можно использовать отдельно от Compose, подключив Django к PostgreSQL, запущенному вне Docker Compose. Создайте корневой файл .env и укажите имя хоста базы в DB_HOST. Если PostgreSQL запущен непосредственно на Windows-хосте, укажите host.docker.internal.

Соберите образ backend, примените миграции и запустите API:

    docker build -t booking-drf .
    docker run --rm --env-file .env booking-drf python manage.py migrate
    docker run --rm --env-file .env -p 8000:8000 booking-drf

Так запускается только Django API. Frontend запускайте отдельно по инструкции с npm выше. Контейнер использует сервер Django для разработки; для публикации настройте production WSGI-сервер и параметры.

## Документация API

| Документация | Адрес |
|---|---|
| Swagger UI | http://127.0.0.1:8000/api/docs/ |
| OpenAPI-схема | http://127.0.0.1:8000/api/schema/ |

## Endpoints API

Все пути указаны относительно http://127.0.0.1:8000. Для списков используется пагинация по 20 записей с полями count, next, previous и results.

### Аутентификация

| Метод | Endpoint | Доступ | Описание |
|---|---|---|---|
| POST | /api/auth/register/ | Публичный | Создать аккаунт с полями first_name, last_name, email и password; токены находятся внутри tokens. |
| POST | /api/auth/login/ | Публичный | Принять email и password, вернуть access и refresh. |
| POST | /api/token/refresh/ | Публичный | Принять refresh, вернуть новый access и обновлённый refresh-токен. |
| POST | /api/auth/logout/ | С аутентификацией | Принять refresh и добавить его в blacklist. |

Для аутентифицированных запросов передавайте заголовок Authorization: Bearer <access-token>. Access-токен действует 15 минут, refresh-токен — 7 дней. Ротация refresh-токенов и добавление предыдущего токена в blacklist включены.

### Ресурсы

| Метод | Endpoint | Доступ | Описание |
|---|---|---|---|
| GET | /api/resources/ | Публичный | Получить список активных ресурсов. |
| POST | /api/resources/ | С аутентификацией | Создать ресурс; текущий пользователь назначается владельцем. |
| GET | /api/resources/{id}/ | Публичный | Получить активный ресурс. |
| PUT, PATCH | /api/resources/{id}/ | Владелец | Изменить ресурс. |
| DELETE | /api/resources/{id}/ | Владелец | Удалить ресурс. |

Поля ресурса: type (целочисленный ID ResourceType), name, description, capacity, price_per_slot, attributes, open_time, close_time, slot_minutes, min_slots, max_slots и is_active. Поля owner и created_at доступны только для чтения. Типы создаются и управляются через Django Admin.

### Бронирования

| Метод | Endpoint | Доступ | Описание |
|---|---|---|---|
| GET | /api/bookings/ | С аутентификацией | Получить бронирования пользователя; staff видит все. |
| POST | /api/bookings/ | С аутентификацией | Создать бронирование. |
| GET | /api/bookings/{id}/ | Владелец или staff | Получить бронирование. |
| PATCH | /api/bookings/{id}/ | Владелец или staff | Частично изменить бронирование. |
| POST | /api/bookings/{id}/cancel/ | Владелец или staff | Отменить бронирование. |

Для создания передаются resource, start, end и необязательный comment. API назначает пользователя и начальный статус pending. Проверяется, что окончание позже начала, ресурс активен и время не пересекается с другим бронированием ресурса в статусе pending или confirmed. Поля user и status доступны только для чтения. Отменённое или завершённое бронирование нельзя отменить повторно.

## Ограничения

- Отдельного API endpoint для типов ресурсов нет; управляйте ими через Django Admin.
- Для ресурсов не настроены поля поиска. API не фильтрует бронирования по статусу; вкладки фронтенда фильтруют только текущую страницу.
- Часы работы, лимиты слотов, вместимость и цена хранятся, но не полностью учитываются при проверке бронирования; total_price по ним не рассчитывается.
- Настройки проекта предназначены для разработки. Перед публикацией задайте безопасные DEBUG, ALLOWED_HOSTS и хранение секретов.
- В accounts/tests.py и bookings/tests.py пока нет поведенческих тестов.

## Проверки

    python manage.py check
    python manage.py test

## Структура проекта

    Booking-DRF/
    ├── accounts/       Представления и URL аутентификации
    ├── bookings/       Модели ресурсов и бронирований, API, права и admin
    ├── server/         Настройки Django и корневые URL
    ├── frontend/       Приложение React/Vite
    ├── manage.py
    ├── requirements.txt
    ├── .env.example
    ├── README.md
    └── README-RU.md
