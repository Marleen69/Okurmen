# Структура проекта Okurmen

## Общая структура

```
Okurmen b-11/
├── backend/                 # Django Backend API
│   ├── config/             # Настройки Django проекта
│   ├── exams/              # Приложение экзаменов
│   ├── manage.py           # Django management script
│   ├── requirements.txt    # Python зависимости
│   ├── README.md           # Документация Backend
│   └── API_DOCUMENTATION.md # Подробная документация API
├── frontend/                # Next.js Frontend
│   ├── package.json        # Node.js зависимости
│   ├── tailwind.config.js  # Конфигурация Tailwind CSS
│   ├── tsconfig.json       # Конфигурация TypeScript
│   └── ...
├── README.md               # Общая документация проекта
└── .gitignore             # Git ignore правила
```

---

## Backend структура

### Модели данных (`exams/models.py`)

1. **CustomUser** (расширение AbstractUser)
   - Роли: ADMIN (Учитель), STUDENT (Студент)
   - Поля: username, email, first_name, last_name, role

2. **Question**
   - text: Текст вопроса
   - correct_answer: Правильный ответ
   - topic: Категория вопроса

3. **Exam**
   - title: Название экзамена
   - admin: Создатель (ForeignKey на CustomUser с ролью ADMIN)
   - duration_minutes: Длительность в минутах
   - total_questions: Количество вопросов для студента
   - questions: Many-to-Many связь с Question (пул вопросов)
   - is_active: Активен ли экзамен

4. **Result**
   - student: Студент (ForeignKey на CustomUser с ролью STUDENT)
   - exam: Экзамен (ForeignKey на Exam)
   - start_time: Время начала
   - end_time: Время окончания
   - selected_question_ids: JSON список ID выбранных вопросов
   - answers_data: JSON с ответами студента {'question_id': 'ответ'}
   - score: Количество правильных ответов
   - status: IN_PROGRESS, COMPLETED, TIMED_OUT

### API Эндпоинты

#### Admin API (требуется роль ADMIN)

- `GET/POST /api/admin/questions/` - CRUD для вопросов
- `GET/POST/PUT/DELETE /api/admin/questions/{id}/` - Операции с вопросом
- `GET/POST /api/admin/exams/` - CRUD для экзаменов
- `GET/POST/PUT/DELETE /api/admin/exams/{id}/` - Операции с экзаменом
- `GET /api/admin/exams/{exam_id}/results/` - Результаты экзамена

#### Student API (требуется роль STUDENT)

- `POST /api/exam/{exam_id}/start/` - Начать тест
  - Выбирает случайные вопросы из пула
  - Создает Result со статусом IN_PROGRESS
  - Возвращает вопросы БЕЗ правильных ответов

- `POST /api/exam/submit/{result_id}/` - Отправить тест
  - Проверяет время (TIMED_OUT если истекло)
  - Подсчитывает баллы
  - Сохраняет результат со статусом COMPLETED

#### Results API (доступен всем аутентифицированным)

- `GET /api/results/` - Список результатов (студенты видят только свои)
- `GET /api/results/{id}/` - Детали результата

### Аутентификация

- Token Authentication (DRF)
- Эндпоинт: `POST /api/auth/login/`
- Заголовок: `Authorization: Token {token}`

---

## Frontend структура

### Технологии

- Next.js 14
- React 18
- TypeScript
- Tailwind CSS

### Конфигурация

- `package.json` - Зависимости и скрипты
- `tailwind.config.js` - Настройки Tailwind CSS
- `postcss.config.js` - Настройки PostCSS
- `tsconfig.json` - Настройки TypeScript
- `next.config.js` - Настройки Next.js

---

## Быстрый старт

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py create_test_data  # Создать тестовые данные
python manage.py runserver
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

---

## Тестовые данные

После выполнения `python manage.py create_test_data`:

- **Админ**: username=`admin`, password=`admin123`
- **Студент**: username=`student`, password=`student123`

---

## Документация

- `backend/README.md` - Документация Backend
- `backend/API_DOCUMENTATION.md` - Подробная документация API с примерами
- `README.md` - Общая документация проекта

