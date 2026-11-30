# VideoAI

Внутренний веб-сервис онлайн-школы для сборки фирменных вертикальных видеороликов (`9:16`, $1080 \times 1920$, 30 fps) на базе **Remotion** без участия монтажёра.

## Возможности сервиса

* **Библиотека многосценовых видеошаблонов:** 3 готовых шаблона под ключевые задачи школы (*Анонс эфира*, *Промо курса*, *Кейс ученика*).

* **Гибкая настройка:** редактирование текстов, акцентных и фоновых цветов, загрузка собственных изображений и аудиодорожки (лимит $15\text{ МБ}$), включение/отключение и перестановка сцен с мгновенным пересчётом длительности.

* **Preview Parity:** живой предпросмотр в браузере через `@remotion/player` полностью совпадает по шрифтам (`@fontsource/inter`, `@fontsource/montserrat`), безопасной зоне и анимациям с итоговым MP4 с сервера.

* **Фоновый рендер и очередь:** асинхронная генерация на сервере через BullMQ + Redis (AOF), живой прогресс, позиция в очереди и примерное время ожидания по SSE, мгновенная отмена активного рендера, просмотр и скачивание MP4, а также удаление отдельных записей и очистка истории вместе с файлами в S3.

* **Полная изоляция шаблонов:** добавление четвёртого шаблона выполняется строго внутри пакета `templates/` без единой правки в `web/`, `api/` и `worker/`.

## Шаблоны, референсы Envato и примеры MP4

Шаблоны разработаны с нуля на Remotion по визуальным мотивам вертикальных моушн-шаблонов для Stories/Reels (без копирования чужих файлов):

| Шаблон | ID | Референс на Envato Elements (Video Templates) | Пример готового MP4 |
| ----- | ----- | ----- | ----- |
| **Анонс эфира** | `live-announcement` | [Vertical Multiscreen Event Speaker Promo](https://elements.envato.com/vertical-multiscreen-event-speaker-promo-6XEVS69) | `samples/live-announcement.mp4` |
| **Промо курса** | `course-promo` | [Online Educational Course Promo Vertical Reels](https://elements.envato.com/online-educational-course-promo-vertical-reels-S8P8DRQ) | `samples/course-promo.mp4` |
| **Кейс ученика** | `student-case` | [Social Media Reels - Social Media Testimonials](https://elements.envato.com/social-media-reels-social-media-testimonials-premi-65C8A7R) | `samples/student-case.mp4` |

## Демо-доступ для проверки

* **Адрес сервиса (локально):** `http://localhost:8080`

* **Внешний адрес (туннель):** `https://episepalous-unglamorously-belen.ngrok-free.dev`

* **Тестовый email:** `demo@videoai.local`

* **Тестовый пароль:** `DemoPass123!`

*(Также на экране входа доступна быстрая самостоятельная регистрация нового аккаунта.)*

## Технологический стек

* **Frontend (`web/`):** Next.js 16 (App Router), React 19, Tailwind CSS v4, shadcn/ui (`base-maia`), React Hook Form + Zod, `@remotion/player` (`4.0.547`).

* **Backend (`api/`):** NestJS, Prisma ORM, JWT-авторизация, BullMQ, Redis Pub/Sub (SSE), `@aws-sdk/client-s3`.

* **Worker (`worker/`):** Node.js 22, Remotion (`4.0.547`), предустановленный `chrome-headless-shell`, FFmpeg, `WORKER_CONCURRENCY=2`.

* **Инфраструктура (`infra/`):** Docker Compose, Caddy 2.9.1 (единый вход на порту `8080`), PostgreSQL 16, Redis 7 (AOF), SeaweedFS 3.80 (S3).

## Быстрый запуск в Docker (рекомендуется)

### 1. Подготовка переменных окружения

Скопируй `.env.example` в `.env` и при необходимости обнови секреты:

```bash
cp .env.example .env
```

### 2. Сборка и запуск всего стека

```bash
npm run app:up
```

Команда соберёт multi-stage образы `api`, `worker` (с предустановленным Chromium) и `web`, а также поднимет `postgres`, `redis`, `s3` и `proxy` (Caddy).

### 3. Применение миграций БД (при первом запуске на чистой базе)

```bash
npm run db:migrate
```

После этого сервис будет доступен по адресу **`http://localhost:8080`**.

### Полезные команды

```bash
# Просмотр логов сервисов приложения
npm run app:logs

# Остановка полного стека
npm run app:down

# Запуск только инфраструктуры (Postgres, Redis, S3, Caddy) для локальной разработки
npm run infra:up

# Проверки качества и тесты
npm run lint
npm test

# Бенчмарк рендера 15 / 30 / 60 секунд в контейнере worker
node scripts/benchmark-renders.mjs --mode=durations --label=durations-15-30-60
```

## Документация и артефакты проекта

* [Архитектура сервиса](docs/architecture.md) — компонентная схема, диаграмма жизненного цикла рендера и контейнерная топология.

* [Расчёт реализации](docs/implementation-calculation.md) — выбор архитектуры рендера, реальные замеры на 15/30/60 с, расчёт мощностей на 100 и 1000 роликов/день, экономика в рублях и план масштабирования.

* [Принятые решения (ADR)](docs/adr.md) — обоснование ключевых архитектурных и инженерных решений.

* [Отчёт по 6 контрольным сценариям](docs/scenarios-report.md) — результаты сквозного тестирования всех сценариев ТЗ.

* [Плейбук добавления нового шаблона](agents/playbooks/add-template.md) — пошаговая инструкция добавления 4-го шаблона строго внутри `templates/`.

* [Правила контейнеризации](agents/rules/DOCKERFILE_BEST_PRACTICES.md) — стандарты безопасности образов, применённые в `infra/docker/`.

## Структура репозитория

```text
├── api/            # Backend на NestJS (Auth, Media, Renders REST + SSE)
├── worker/         # Фоновый рендер-воркер на BullMQ + Remotion
├── web/            # Frontend на Next.js 16 + @remotion/player
├── templates/      # Изолированный пакет видеошаблонов (@videoai/templates)
├── shared/         # Общие DTO, статусы и видеопресеты (@videoai/shared)
├── database/       # Схема Prisma и миграции (@videoai/database)
├── infra/          # Dockerfiles, конфиги Caddy и SeaweedFS
├── scripts/        # Скрипт нагрузочных замеров производительности
├── docs/           # Архитектура, расчёт реализации, ADR и отчёт по сценариям
├── samples/        # 3 готовых MP4-ролика по каждому шаблону
└── agents/         # Правила разработки, плейбуки и журналы сессий
```