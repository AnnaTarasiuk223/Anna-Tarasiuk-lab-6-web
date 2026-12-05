# URL Shortener Service (Лабораторна робота № 6)

Сервіс скорочення посилань, спроєктований за підходом **design-first** (`openapi.yaml`) та реалізований на **Node.js + Express.js 5 + PostgreSQL (`pg-promise`)** у контейнерах Docker.

## Швидкий запуск з нуля

1. Скопіюйте шаблон змінних середовища та за потреби змініть пароль:
   ```bash
   cp .env.sample .env
   ```

2. Запустіть сервіс і базу даних однією командою:
   ```bash
   docker compose up --build
   ```

3. Відкрийте інтерактивну документацію Swagger UI у браузері:
   - http://localhost:8080/api-docs

4. Перевірте стан сервісу (health check):
   - http://localhost:8080/health

## Перевірка специфікації OpenAPI

```bash
npx @redocly/cli lint openapi.yaml
```

## Перевірка збереження даних після перезапуску

1. Створіть кілька посилань через Swagger UI або `curl` (приклади у `test.txt`).
2. Зробіть переходи за ними (`GET http://localhost:8080/<code>`).
3. Перезапустіть контейнери без видалення volume:
   ```bash
   docker compose down
   docker compose up
   ```
4. Виконайте `GET http://localhost:8080/api/links` — усі посилання та лічильники переходів збережуться.

## Структура проєкту

- `openapi.yaml` — специфікація OpenAPI 3.0.3 (єдине джерело правди для API і Swagger UI)
- `compose.yaml` та `Dockerfile` — конфігурація Docker-контейнерів
- `db/init.sql` — SQL-скрипт ініціалізації таблиці `links` у PostgreSQL
- `src/server.js` — точка входу сервера та graceful shutdown
- `src/app.js` — налаштування Express 5, Swagger UI, `/health` і маршрутів
- `src/db/index.js` — ініціалізація `pg-promise`
- `src/routes/links.js` — CRUD-маршрути `/api/links`
- `src/routes/redirect.js` — маршрут перенаправлення `GET /:code`
- `src/middleware/errorHandler.js` — централізована обробка помилок
- `src/utils/validation.js` — валідація URL/alias та генерація кодів Base62
- `test.txt` — команди `curl` для перевірки всіх операцій і кодів стану
