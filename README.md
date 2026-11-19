## AI Task Manager
Веб-приложение для управления задачами. Backend на Node.js и Express, frontend на React и Vite, данные хранятся в PostgreSQL. Дополнительно предусмотрен Python-скрипт для экспорта задач в CSV. Проект полностью запускается в Docker Compose одной командой.

## Стек и требования
Node.js 18+
PostgreSQL 14+
Python 3.9+
Docker Desktop (Compose v2 входит в комплект)
Backend: Express, pg
Frontend: React 18, Vite
Python: psycopg2-binary

## Структура проекта и назначение файлов
ai-task-manager/
├── backend/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── controllers/taskController.js
│   │   ├── routes/taskRoutes.js
│   │   └── middleware/errorHandler.js
│   ├── sql/
│   │   ├── 3.1. backend sql init.sql
│   │   └── docker-init.sql
│   ├── .env.example
│   ├── .dockerignore
│   ├── Dockerfile
│   ├── package.json
│   ├── app.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── api/tasks.js
│   │   ├── components/TaskForm.jsx
│   │   ├── components/TaskTable.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── .dockerignore
│   ├── Dockerfile
│   ├── package.json
│   └── vite.config.js
├── python/
│   ├── export_tasks.py
│   └── requirements.txt
├── docker-compose.yml
├── .gitignore
└── README.md

## Backend
backend/package.json — зависимости и команды запуска backend.
backend/.env.example — пример настроек сервера и подключения к PostgreSQL. Его нужно скопировать в .env и указать параметры локальной базы. При запуске в Docker файл .env в контейнер не копируется: переменные задаются в docker-compose.yml.
backend/src/config/db.js — создаёт пул подключений к PostgreSQL.
backend/src/controllers/taskController.js — обработчики создания, получения, изменения и удаления задач.
backend/src/routes/taskRoutes.js — связывает HTTP-маршруты /tasks с обработчиками контроллера.
backend/src/middleware/errorHandler.js — обрабатывает ошибки и отправляет клиенту JSON-ответ.
backend/src/app.js — настраивает Express, JSON, CORS, маршруты /tasks и проверку /health.
backend/server.js — проверяет подключение к PostgreSQL и запускает HTTP-сервер.
backend/Dockerfile — рецепт сборки образа backend: базовый образ Node 20 (alpine), установка зависимостей и запуск node server.js.
backend/.dockerignore — исключает из образа node_modules и .env.

## PostgreSQL
backend/sql/3.1. backend sql init.sql — сценарий для локального запуска через psql: создаёт таблицу tasks, ограничение допустимых статусов и индекс по статусу.
backend/sql/docker-init.sql — тот же сценарий без команды CREATE DATABASE: базу создаёт сам контейнер Postgres (переменная POSTGRES_DB), файл монтируется в /docker-entrypoint-initdb.d/ и выполняется при первой инициализации.
Поля таблицы: id, title, description, status, created_at.
Допустимые статусы: new, in_progress, done.

## Frontend
frontend/package.json — зависимости и команды разработки, сборки и локального просмотра.
frontend/vite.config.js — подключает React-плагин, задаёт порт Vite и проксирует запросы /tasks и /health на backend. Адрес backend берётся из переменной окружения BACKEND_URL (задаётся в docker-compose.yml); вне Docker используется значение по умолчанию http://localhost:4000.
frontend/index.html — HTML-страница, в которую монтируется React-приложение.
frontend/src/main.jsx — точка входа frontend: подключает стили и отображает компонент App.
frontend/src/api/tasks.js — функции для HTTP-запросов к API задач.
frontend/src/components/TaskForm.jsx — форма создания задачи.
frontend/src/components/TaskTable.jsx — таблица задач с выбором статуса и удалением.
frontend/src/App.jsx — загружает задачи и связывает форму, таблицу и API.
frontend/src/index.css — стили приложения.
frontend/Dockerfile — образ frontend: Node 20 (alpine) и запуск dev-сервера Vite.
frontend/.dockerignore — исключает из образа node_modules и dist.

## Docker
docker-compose.yml (в корне проекта) — описывает три сервиса: db (PostgreSQL 16 с volume и healthcheck), backend и frontend. Задаёт переменные окружения, порядок старта и проброс портов.
Сервисы находят друг друга по именам во внутренней сети Docker: backend подключается к базе по хосту db, прокси Vite — к backend
 по http://backend:4000.

## Python и общие файлы
python/export_tasks.py — подключается к PostgreSQL и экспортирует задачи в CSV.
python/requirements.txt — зависимости Python, необходимые для экспорта.
.gitignore — исключает из Git локальные файлы и каталоги, например .env, node_modules и виртуальное окружение.
README.md — описание проекта и инструкции по настройке, запуску и проверке.

## Запуск в Docker (основной способ)
Из корня проекта:
docker compose up -d --build
Первая сборка занимает несколько минут — скачиваются образы node:20-alpine и postgres:16-alpine. Ручное создание базы и таблицы не требуется: контейнер Postgres при первом старте создаёт базу task_manager и выполняет backend/sql/docker-init.sql.
Проверка:
docker ps                # три контейнера со статусом Up: db, backend, frontend
docker compose logs      # логи всех сервисов
docker compose logs -f   # следить за логами вживую (выход — Ctrl+C)
В логах backend должны быть строки о подключении к PostgreSQL и запуске сервера на порту 4000.
Приложение: http://localhost:5173. Проверка API: http://localhost:4000/health.

## Полезные команды:
docker compose stop      # остановить контейнеры, сохранив данные
docker compose up -d     # запустить снова
docker compose down      # остановить и удалить контейнеры (данные в volume остаются)
docker compose down -v   # удалить контейнеры и volume — база пересоздастся с нуля
Данные хранятся в именованном volume pgdata и переживают перезапуск контейнеров. После docker compose down -v база будет инициализирована заново.

## Запуск без Docker (альтернативный способ)
1 Создать базу данных и таблицу
psql -U postgres -c "CREATE DATABASE task_manager;"
psql -U postgres -d task_manager -f "backend/sql/3.1. backend sql init.sql"
Если база уже существует, первую команду повторно выполнять не нужно.
2 Настроить и запустить backend
В PowerShell:
cd backend
Copy-Item .env.example .env
Отредактируйте backend/.env: укажите пароль и остальные параметры PostgreSQL. Затем установите зависимости и запустите сервер:
npm install
npm run dev
Backend будет доступен по адресу http://localhost:4000.
Для обычного запуска без nodemon:
npm start
3 Запустить frontend
Откройте второй терминал из корня проекта:
cd frontend
npm install
npm run dev
Приложение будет доступно по адресу http://localhost:5173.
Для проверки production-сборки:
npm run build
4 Экспортировать задачи в CSV
Из корня проекта создайте виртуальное окружение.
PowerShell:
cd python
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python export_tasks.py --output tasks.csv

## Linux/macOS:
cd python
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python export_tasks.py --output tasks.csv

Перед экспортом проверьте, что export_tasks.py использует параметры подключения к той же базе, что и backend. Если скрипт ожидает переменные окружения, задайте их в терминале или настройте загрузку .env.
Проверка работоспособности
1 Убедитесь, что контейнеры запущены (docker ps) либо, при запуске без Docker, что PostgreSQL работает и база с таблицей созданы.
2 Проверьте health endpoint:
curl.exe http://localhost:4000/health
Ожидаемый ответ:
{"status":"ok"}
3 Проверьте получение списка задач:
curl.exe http://localhost:4000/tasks
4 Откройте http://localhost:5173, добавьте задачу, измените её статус и удалите её. После перезагрузки страницы данные сохраняются.
5 Запустите экспорт и убедитесь, что файл tasks.csv создан.

## Примеры проверки API в PowerShell
Создать задачу:
$body = @{
  title = "Проверить приложение"
  description = "Тестовый запрос к API"
} | ConvertTo-Json

Invoke-RestMethod `
  -Uri "http://localhost:4000/tasks" `
  -Method Post `
  -ContentType "application/json" `
  -Body $body

## Получить список задач:
Invoke-RestMethod -Uri "http://localhost:4000/tasks" -Method Get

## API
Метод	URL	Описание
POST	/tasks	Создать задачу
GET	/tasks	Получить список задач
PUT	/tasks/:id	Обновить поля задачи, включая статус
DELETE	/tasks/:id	Удалить задачу
GET	/health	Проверить доступность сервера
Для POST /tasks передайте JSON с обязательным title и необязательным description. Допустимые статусы: new, in_progress, done.

## Замечания по конфигурации Vite
Вне Docker прокси по умолчанию ведёт на http://localhost:4000. В Docker адрес backend подставляется через переменную BACKEND_URL=http://backend:4000 из docker-compose.yml, поэтому один и тот же конфиг работает в обоих режимах. Оба пути — /tasks и /health — проксируются на backend.