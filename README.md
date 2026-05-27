# nexora-backend

NestJS API для хранения произвольных JSON-документов в PostgreSQL (`jsonb`) и выдачи отфильтрованных записей.

## Стек

- NestJS 10
- PostgreSQL 16 + TypeORM
- Валидация: `class-validator`

## Быстрый старт

```bash
# Node 18+
nvm use 18

# PostgreSQL
docker compose up -d

cp .env.example .env

npm install
npm run start:dev
```

API: `http://localhost:3000`

## Эндпоинты

| Метод | Путь | Описание |
|-------|------|----------|
| GET | `/health` | Проверка сервиса |
| POST | `/records` | Сохранить JSON |
| GET | `/records` | Список с фильтрами |
| GET | `/records/:id` | Одна запись |
| PATCH | `/records/:id` | Обновить |
| DELETE | `/records/:id` | Удалить |

### Сохранение

```bash
curl -X POST http://localhost:3000/records \
  -H "Content-Type: application/json" \
  -d '{
    "collection": "users",
    "data": {
      "name": "Алексей",
      "status": "active",
      "role": "admin",
      "tags": ["vip"]
    }
  }'
```

### Фильтрация при выдаче

Фильтр `filter` — JSON-объект. PostgreSQL оператор `@>`: в `data` должны быть **все** указанные ключи со значениями (вложенные объекты тоже).

```bash
# только active admin
curl 'http://localhost:3000/records?filter={"status":"active","role":"admin"}'

# по коллекции + фильтр + пагинация (страница 2, по 10 записей)
curl 'http://localhost:3000/records?collection=users&filter={"status":"active"}&page=2&limit=10'

# или через offset: пропустить 10, взять 10
curl 'http://localhost:3000/records?limit=10&offset=10'
```

Ответ:

```json
{
  "items": [ { "id": "...", "data": { ... }, "collection": "users", ... } ],
  "total": 42,
  "limit": 10,
  "offset": 10,
  "page": 2,
  "totalPages": 5,
  "hasNext": true,
  "hasPrev": true
}
```

### Параметры списка GET /records

| Параметр | Описание |
|----------|----------|
| `filter` | JSON, например `{"status":"active"}` |
| `collection` | метка группы |
| `limit` | размер страницы (1–100, по умолчанию 50) |
| `page` | номер страницы с 1 (удобнее для UI) |
| `offset` | сдвиг вручную (если не передан `page`) |

## Переменные окружения

См. `.env.example`.

## Скрипты

- `npm run start:dev` — разработка с hot-reload
- `npm run build` — сборка
- `npm run start:prod` — production
