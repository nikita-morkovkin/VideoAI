# Архитектура сервиса VideoAI

**VideoAI** — внутренний веб-сервис онлайн-школы для сборки фирменных вертикальных видеороликов ($1080 \times 1920$, $30\text{ fps}$) на базе **Remotion** с живым предпросмотром в браузере (**Preview Parity**) и асинхронным серверным рендером.

---

## 1. Компонентная схема системы

Весь внешний трафик (веб-интерфейс, REST API, потоковые события SSE и раздача медиа/MP4) проходит через единую точку входа **Caddy** на порту `8080`. Это устраняет проблемы с CORS и позволяет публиковать сервис наружу через один порт.

```mermaid
flowchart TB
    User["Браузер пользователя"]

    subgraph Edge["Единая точка входа"]
        Proxy["Caddy Proxy (:8080)<br/>/ -> web:3000<br/>/api/* -> api:3001 (SSE flush -1)<br/>/storage/* -> s3:9000"]
    end

    subgraph App["Контейнеры приложения (profile: app)"]
        Web["web (Next.js 16 + React 19)<br/>Каталог, динамический редактор,<br/>@remotion/player, очередь /renders"]
        Api["api (NestJS :3001)<br/>Auth (JWT), Media upload (<= 15 МБ),<br/>Renders REST + SSE /events"]
        Worker["worker (Node.js + Remotion)<br/>Chromium + FFmpeg, shm_size: 1gb,<br/>WORKER_CONCURRENCY=2"]
    end

    subgraph Data["Инфраструктура данных"]
        PG[("PostgreSQL 16<br/>users, media, render_jobs")]
        Redis[("Redis 7 (AOF)<br/>BullMQ очередь +<br/>Pub/Sub (progress / cancel)")]
        S3[("SeaweedFS S3 (:9000)<br/>Загруженные фото/аудио<br/>и готовые MP4")]
    end

    subgraph Packages["Общие пакеты монорепозитория"]
        Templates["@videoai/templates<br/>templateRegistry, Zod-схемы,<br/>React-композиции, шрифты"]
        Shared["@videoai/shared<br/>DTO, статусы, пресеты видео"]
        DBPkg["@videoai/database<br/>Prisma Schema + Client"]
    end

    User -->|"HTTP / SSE"| Proxy
    Proxy -->|"/"| Web
    Proxy -->|"/api/*"| Api
    Proxy -->|"/storage/*"| S3

    Api -->|"Prisma"| PG
    Api -->|"BullMQ enqueue / PubSub"| Redis
    Api -->|"Upload / Delete"| S3

    Worker -->|"BullMQ consume / PubSub"| Redis
    Worker -->|"Обновление статусов"| PG
    Worker -->|"Загрузка готового MP4"| S3
    Worker -->|"Загрузка медиа (MEDIA_INTERNAL_BASE_URL)"| Proxy

    Templates -.-> Web
    Templates -.-> Api
    Templates -.-> Worker
    Shared -.-> Web
    Shared -.-> Api
    Shared -.-> Worker
    DBPkg -.-> Api
    DBPkg -.-> Worker
```

---

## 2. Жизненный цикл задачи рендера и отмены

Система разделяет быстрые клиентские операции (редактирование и предпросмотр) и ресурсоёмкий рендер MP4. Состояние задач хранится в **PostgreSQL**, постановка в очередь и доставка событий в реальном времени работают через **Redis**.

```mermaid
sequenceDiagram
    actor User as Браузер (web)
    participant API as NestJS API
    participant PG as PostgreSQL
    participant Redis as Redis (BullMQ + Pub/Sub)
    participant Worker as Remotion Worker
    participant S3 as SeaweedFS (S3)

    User->>API: POST /api/renders (templateId, inputProps)
    API->>API: Валидация через templateRegistry + расчёт idempotencyKey
    API->>PG: Проверка дубликата / создание render_job (QUEUED)
    API->>Redis: Добавление задачи в BullMQ + publishProgress
    API-->>User: 201 Created (RenderJobDto, позиция в очереди, ETA)

    User->>API: GET /api/renders/events?token=... (SSE)
    Redis->>Worker: Выдача задачи из очереди BullMQ
    Worker->>PG: Статус PROCESSING
    Worker->>Redis: publishProgress (render.progress: 0%..99%)
    Redis-->>API: Pub/Sub событие прогресса
    API-->>User: SSE event: render.progress

    Worker->>S3: Потоковая загрузка готового MP4
    Worker->>PG: Статус COMPLETED (outputStorageKey, size, renderTimeMs)
    Worker->>Redis: publishProgress (COMPLETED, outputUrl)
    API-->>User: SSE event: render.progress (COMPLETED)

    opt Отмена активного рендера
        User->>API: POST /api/renders/:id/cancel
        API->>PG: Условный перевод в CANCELLED
        API->>Redis: Удаление из очереди + publishCancel
        Redis->>Worker: Сигнал отмены (AbortSignal)
        Worker->>Worker: Прерывание renderMedia + удаление временного файла
    end
```

---

## 3. Структура монорепозитория и изоляция шаблонов

Проект организован как npm-монорепозиторий с жёстким разделением ответственности:

| Пакет / каталог | Назначение |
| :--- | :--- |
| `templates/` (`@videoai/templates`) | Единственное место, где описываются видеошаблоны: Zod-схемы с метаданными (`withFieldMeta`), React-композиции на Remotion, локальные шрифты (`@fontsource/inter`, `@fontsource/montserrat`), расчёт длительности сцен и реестр `templateRegistry`. |
| `shared/` (`@videoai/shared`) | Общие TypeScript-типы, DTO, статусы задач (`RENDER_STATUS`, `ACTIVE_RENDER_STATUSES`, `TERMINAL_RENDER_STATUSES`) и пресеты разрешения (`VERTICAL_9_16`). |
| `database/` (`@videoai/database`) | Схема Prisma, миграции и сгенерированный клиент PostgreSQL. |
| `api/` | Backend на NestJS: JWT-авторизация, загрузка и валидация медиафайлов (лимит $15\text{ МБ}$, ошибка `413`), CRUD и отмена задач рендера, очистка истории вместе с файлами S3, SSE-стрим прогресса. |
| `worker/` | Фоновый обработчик BullMQ: собирает Webpack-бандл Remotion при старте, запускает предустановленный `chrome-headless-shell` + FFmpeg, публикует прогресс, поддерживает мгновенную отмену и восстановление после рестарта. |
| `web/` | Frontend на Next.js 16 (App Router) + Tailwind CSS v4 + shadcn/ui (`base-maia`, тёмная тема): динамический каталог, форма редактора по метаданным схемы, плеер `@remotion/player` с защитой от пустых полей (`resolvePreviewProps`) и дашборд очереди `/renders`. |
| `infra/` | Multi-stage Dockerfiles (`api`, `worker`, `web`), конфиг Caddy (`infra/caddy/Caddyfile`) и конфигурация S3 (`infra/seaweedfs/s3.json`). |

### Инвариант изоляции шаблонов
Ни один из сервисов (`web/`, `api/`, `worker/`) не содержит хардкода конкретных ID шаблонов:
* `web/` строит витрину из `templateRegistry.getMetadataList()`, а поля формы — из `extractTemplateFields(template.objectSchema)`.
* `api/` валидирует `inputProps` и считает длительность ролика через `templateRegistry.validateProps()` и `resolveDurationInFrames()`.
* `worker/` рендерит любую композицию, зарегистрированную в `templateRegistry`.

Благодаря этому добавление нового (четвёртого) шаблона выполняется строго внутри `templates/` без единой правки в остальных пакетах (см. `agents/playbooks/add-template.md`).

---

## 4. Сетевая и контейнерная топология

Запуск полного стека выполняется одной командой `npm run app:up` (`docker-compose.yaml` + override `docker-compose.app.yaml` с профилем `app`).

| Сервис | Образ / сборка | Внутренний адрес | Порядок старта и особенности |
| :--- | :--- | :--- | :--- |
| `postgres` | `postgres:16-alpine` | `postgres:5432` | Том `pg_data`, healthcheck `pg_isready`. |
| `redis` | `redis:7-alpine` | `redis:6379` | Том `redis_data`, персистентность AOF (`everysec`), healthcheck `redis-cli ping`. |
| `s3` | `chrislusf/seaweedfs:3.80` | `s3:9000` | Том `s3_data`, S3-шлюз, healthcheck `/status`. |
| `api` | `infra/docker/api.Dockerfile` | `api:3001` | Ждёт `postgres`, `redis`, `s3`. Non-root `USER node`, read-only код (`555`), healthcheck `/api/health`. |
| `worker` | `infra/docker/worker.Dockerfile` | — | Ждёт `postgres`, `redis`, `s3`, `api`. `shm_size: 1gb`, `WORKER_CONCURRENCY=2`, предустановленный Chromium в `/app/node_modules/.remotion`, доступ к медиа через `http://proxy:8080/storage`. |
| `web` | `infra/docker/web.Dockerfile` | `web:3000` | Ждёт `api`. Next.js production server под PID 1, `NEXT_PUBLIC_API_URL=/api`, non-root `USER node`. |
| `proxy` | `caddy:2.9.1-alpine` | `proxy:8080` | Ждёт `s3`, `api`, `web`. Единый внешний порт `8080`, `flush_interval -1` для SSE. |