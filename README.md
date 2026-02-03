# Mello Git

Простой и красивый десктопный клиент для Git на [Wails](https://wails.io) + React.

![Mello Git](https://img.shields.io/badge/Mello-Git-e8a84a?style=flat-square)

## Возможности

- Открытие репозитория по пути
- Просмотр текущей ветки и списка веток
- Список изменённых файлов (статус: M, A, D, new)
- Просмотр diff по выбранному файлу
- Stage / Unstage файлов
- Создание коммита с сообщением
- История последних коммитов в сайдбаре

## Требования

- Go 1.22+
- Node.js 18+
- Git (системный)
- Для сборки под macOS: Xcode Command Line Tools
- Wails CLI v2.11+ (`go install github.com/wailsapp/wails/v2/cmd/wails@latest`)

## Разработка

```bash
# Установка зависимостей фронтенда
cd frontend && npm install && cd ..

# Запуск в режиме разработки (hot reload)
wails dev
```

## Сборка

```bash
cd frontend && npm run build && cd ..
wails build
```

Готовое приложение появится в `build/bin/`.

## Структура проекта

- `main.go`, `app.go` — Go-бэкенд (Wails + вызовы git через CLI)
- `frontend/` — React + TypeScript + Vite
- Биндинги в `frontend/wailsjs/` генерируются командой `wails generate module`

## Лицензия

MIT
