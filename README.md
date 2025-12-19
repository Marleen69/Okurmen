# Okurmen Project

Проект с архитектурой разделения на Backend и Frontend.

## Технологический стек

- **Backend**: Python / Django Rest Framework (DRF)
- **Frontend**: Next.js (React) с Tailwind CSS
- **Database**: PostgreSQL (или SQLite для локальной разработки)

## Структура проекта

```
.
├── backend/          # Django Backend
│   └── requirements.txt
└── frontend/         # Next.js Frontend
    └── package.json
```

## Установка и запуск

### Backend (Django)

1. Перейдите в папку backend:
```bash
cd backend
```

2. Создайте виртуальное окружение:
```bash
python -m venv venv
```

3. Активируйте виртуальное окружение:
- Windows: `venv\Scripts\activate`
- Linux/Mac: `source venv/bin/activate`

4. Установите зависимости:
```bash
pip install -r requirements.txt
```

5. Создайте Django проект (если еще не создан):
```bash
django-admin startproject config .
```

### Frontend (Next.js)

1. Перейдите в папку frontend:
```bash
cd frontend
```

2. Установите зависимости:
```bash
npm install
```

3. Запустите dev сервер:
```bash
npm run dev
```

Приложение будет доступно по адресу: http://localhost:3000

## Разработка

- Backend API будет доступен на порту 8000 (по умолчанию)
- Frontend будет доступен на порту 3000 (по умолчанию)

