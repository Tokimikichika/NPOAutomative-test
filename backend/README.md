# Test18 - NestJS + PostgreSQL

Тестовое задание на NestJS с PostgreSQL.

## Технологии

- Backend: NestJS (TypeScript)
- БД: PostgreSQL (через docker-compose)
- ORM: TypeORM

## Установка и запуск

### 1. Установка зависимостей

```bash
npm install
```

### 2. Запуск PostgreSQL через Docker Compose

```bash
docker-compose up -d
```

### 3. Заполнение базы данных тестовыми данными

```bash
npm run seed
```

Это создаст 50,000 записей в таблице `items`.

### 4. Запуск приложения

```bash
# Режим разработки
npm run start:dev

# Продакшн режим
npm run build
npm run start:prod
```

Приложение будет доступно по адресу: http://localhost:3000

## API Endpoints

### GET /items

Получить список items с пагинацией.

**Query параметры:**
- `limit` (опционально, по умолчанию: 10) - количество записей на странице (1-1000)
- `offset` (опционально, по умолчанию: 0) - смещение для пагинации

**Примеры запросов:**

```bash
# Получить первые 10 записей
curl http://localhost:3000/items

# Получить 20 записей со смещением 10
curl http://localhost:3000/items?limit=20&offset=10

# Получить 100 записей
curl http://localhost:3000/items?limit=100
```

**Ответ:**

```json
[
  {
    "id": 1,
    "name": "Item 1",
    "created_at": "2024-01-01T12:00:00.000Z"
  },
  {
    "id": 2,
    "name": "Item 2",
    "created_at": "2024-01-01T12:00:01.000Z"
  }
]
```

## Структура проекта

```
src/
├── main.ts                 # Точка входа приложения
├── app.module.ts           # Корневой модуль
├── config/
│   └── data-source.ts      # Конфигурация TypeORM для миграций
├── items/
│   ├── entities/
│   │   └── item.entity.ts  # Entity для таблицы items
│   ├── dto/
│   │   ├── get-items-query.dto.ts    # DTO для query параметров
│   │   └── item-response.dto.ts      # DTO для ответа
│   ├── items.controller.ts # Контроллер для items
│   ├── items.service.ts    # Сервис для работы с items
│   └── items.module.ts     # Модуль items
└── database/
    └── seeds/
        └── seed.ts         # Скрипт для заполнения БД
```

## Переменные окружения

Можно настроить подключение к БД через переменные окружения (создайте файл `.env`):

```
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=test18_db
NODE_ENV=development
```

## Остановка PostgreSQL

```bash
docker-compose down
```

Для удаления данных:

```bash
docker-compose down -v
```


