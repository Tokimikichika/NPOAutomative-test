# Test18 - Full Stack Application

Полнофункциональное приложение для нагрузочного тестирования API с оптимизациями.

## Архитектура

- **Backend**: NestJS (TypeScript) с PostgreSQL
- **Frontend**: Vue 3 с Vite
- **Database**: PostgreSQL 15
- **Docker**: Все сервисы контейнеризированы

## Структура проекта

```
test18/
├── backend/          # NestJS API сервер
├── frontend/         # Vue 3 веб-приложение
└── docker-compose.yml # Конфигурация Docker Compose
```

## Быстрый старт с Docker

### 1. Запуск всех сервисов

```bash
docker-compose up --build
```

Эта команда:
- Соберет и запустит PostgreSQL
- Соберет и запустит Backend (NestJS)
- Соберет и запустит Frontend (Vue 3)
- Автоматически заполнит базу данных 50,000 записями

### 2. Доступ к приложению

- **Frontend**: http://localhost
- **Backend API**: http://localhost:3000
- **PostgreSQL**: localhost:5432

### 3. Остановка

```bash
docker-compose down
```

Для удаления данных:

```bash
docker-compose down -v
```

## Локальная разработка

### Backend

```bash
cd backend
npm install
docker-compose -f docker-compose.yml up -d postgres 
npm run seed 
npm run start:dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Оптимизации Backend

### Реализованные оптимизации:

1. **Индексы базы данных**
   - Индекс на поле `created_at` для оптимизации сортировки

2. **Connection Pool**
   - Настроен пул соединений (min: 5, max: 20)
   - Настроены таймауты для соединений

3. **Кэширование**
   - Кэширование на уровне приложения (30 секунд)
   - Кэш на 100 элементов максимум

4. **Оптимизация запросов**
   - Использование QueryBuilder для выбора только нужных полей
   - Использование индексов для сортировки

### Переменные окружения для оптимизации:

```env
DB_POOL_MAX=20              # Максимум соединений в пуле
DB_POOL_MIN=5               # Минимум соединений в пуле
DB_POOL_IDLE_TIMEOUT=30000   # Таймаут простоя соединения (мс)
DB_POOL_CONNECTION_TIMEOUT=2000  # Таймаут установки соединения (мс)
```

## Нагрузочное тестирование

### Использование Frontend приложения:

1. Откройте http://localhost в браузере
2. Введите параметры теста:
   - Количество запросов (например, 1000)
   - Задержка между запросами (0 для параллельных)
   - Выберите режим (параллельные/последовательные)
3. Нажмите "Старт нагрузочного теста"
4. Наблюдайте статистику в реальном времени

## API Endpoints

### GET /items

Получить список items с пагинацией.

**Query параметры:**
- `limit` (опционально, по умолчанию: 10) - количество записей на странице (1-1000)
- `offset` (опционально, по умолчанию: 0) - смещение для пагинации

**Пример:**
```bash
curl http://localhost:3000/items?limit=20&offset=10
```

## Мониторинг производительности

После запуска нагрузочного теста вы увидите:

- **Отправлено запросов** - общее количество
- **Успешно выполнено** - количество успешных ответов
- **Ошибок** - количество ошибок
- **Время выполнения** - время с начала теста

## Дополнительные оптимизации (для будущего)

1. **Redis для кэширования** - замена in-memory кэша на Redis
2. **Read Replicas** - использование реплик для чтения
3. **CDN** - кэширование статических ресурсов
4. **Rate Limiting** - ограничение частоты запросов
5. **Database Query Optimization** - анализ медленных запросов
6. **Horizontal Scaling** - масштабирование через несколько инстансов

## Troubleshooting

### Проблема: Backend не может подключиться к PostgreSQL

Убедитесь, что PostgreSQL запущен и здоров:
```bash
docker-compose ps
docker-compose logs postgres
```

### Проблема: Frontend не может подключиться к Backend

Проверьте, что Backend запущен:
```bash
docker-compose logs backend
curl http://localhost:3000/items
```

### Проблема: База данных пустая

Запустите seed скрипт:
```bash
docker-compose exec backend node dist/database/seeds/seed.js
```

Или пересоздайте контейнеры:
```bash
docker-compose down -v
docker-compose up --build
```

## Лицензия

MIT


