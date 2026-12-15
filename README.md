# Booking DRF

REST API для системы бронирования ресурсов и услуг на Django REST Framework.

На текущем этапе проект содержит основу для работы с пользователями и JWT-аутентификацией. Модуль бронирований подготовлен для дальнейшей разработки.

## Возможности

### Готово

- Регистрация пользователя по email
- Вход и получение пары JWT-токенов
- Выход с занесением refresh-токена в blacklist
- Django Admin для управления проектом
- Ограничение частоты запросов и пагинация списка записей
- Подготовленный модуль `accounts`
- Подготовленный модуль `bookings`

### Планируется

- Модель бронирования и управление доступностью
- CRUD API для бронирований
- Статусы и история бронирований
- Проверка конфликтов по времени
- Роли и права пользователей

## Стек

| Технология | Назначение |
|---|---|
| Django 6.1 | Веб-фреймворк |
| Django REST Framework 3.18 | REST API |
| Simple JWT 5.5 | Аутентификация по JWT |
| SQLite | База данных для разработки |

## Структура проекта

```text
Booking-DRF/
├── accounts/       Регистрация, вход и выход пользователя
├── bookings/       Модуль бронирований (на этапе разработки)
├── server/         Настройки и корневые маршруты Django
├── manage.py       Точка входа Django
├── requirements.txt
└── .env.example    Пример переменных окружения
```

## Быстрый запуск

### 1. Клонирование и виртуальное окружение

```powershell
git clone https://github.com/vuhse/Booking-DRF.git
cd Booking-DRF

py -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Настройка окружения

Создайте файл `.env` в корне проекта:

```dotenv
SECRET_KEY=replace-with-a-unique-secret-key
```

Можно начать с примера:

```powershell
copy .env.example .env
```

Затем замените значение `SECRET_KEY` на собственный секретный ключ.

### 3. Инициализация базы данных

```powershell
python manage.py migrate
```

При необходимости создайте суперпользователя для Django Admin:

```powershell
python manage.py createsuperuser
```

### 4. Запуск сервера

```powershell
python manage.py runserver
```

API доступен по адресу: `http://127.0.0.1:8000/`

Админ-панель: `http://127.0.0.1:8000/admin/`

## API аутентификации

Базовый путь: `/api/auth/`

| Метод | Маршрут | Доступ | Описание |
|---|---|---|---|
| `POST` | `/api/auth/register/` | Публичный | Создание пользователя |
| `POST` | `/api/auth/login/` | Публичный | Получение access и refresh токенов |
| `POST` | `/api/auth/logout/` | Авторизованный | Добавление refresh-токена в blacklist |

### Регистрация

```http
POST /api/auth/register/
Content-Type: application/json

{
  "first_name": "Ivan",
  "last_name": "Ivanov",
  "email": "ivan@example.com",
  "password": "SecurePassword123!"
}
```

Успешный ответ содержит сообщение и пару JWT-токенов.

### Вход

```http
POST /api/auth/login/
Content-Type: application/json

{
  "email": "ivan@example.com",
  "password": "SecurePassword123!"
}
```

### Выход

```http
POST /api/auth/logout/
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "refresh": "<refresh_token>"
}
```

### Настройки токенов

Текущая конфигурация Simple JWT:

- access-токен: 15 минут
- refresh-токен: 7 дней
- ротацию refresh-токенов
- blacklist после ротации

## Настройки безопасности

- Токены передаются через заголовок `Authorization: Bearer <token>`
- Refresh-токен должен храниться только на клиенте
- В production необходимо отключить `DEBUG`, задать `ALLOWED_HOSTS` и вынести секреты в защищённую среду

## Тесты

```powershell
python manage.py test
```

На данном этапе тестовые классы приложения присутствуют, но сценарии тестирования ещё не реализованы.

## Разработка

```powershell
python manage.py makemigrations
python manage.py migrate
python manage.py check
```
