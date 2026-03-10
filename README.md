# 🎓 EduManage — Student Management System

A full-stack Student Management web app built with **Django REST Framework** (backend) and **React + Vite** (frontend).

---

## ✨ Features

| Feature | Description |
|---|---|
| 📋 Student List | Paginated table with search, avatars, stats cards |
| ➕ Add Student | Form with validation to enroll new students |
| ✏️ Edit Student | Pre-filled update form |
| 👁️ View Profile | Rich profile card with all student details |
| 🗑️ Delete Student | Confirmation modal before deletion |
| 🔍 Live Search | Filter by name or email instantly |
| 📊 Stats Dashboard | Total / Active / New counts at a glance |
| 🎨 Beautiful UI | Dark sidebar, color-coded avatars, toast notifications |

---

## 🗂️ Project Structure

```
student-mgmt/
├── backend/                  ← Django project
│   ├── manage.py
│   ├── requirements.txt
│   ├── seed.py               ← Populate sample data
│   ├── student_management/
│   │   ├── settings.py
│   │   └── urls.py
│   └── students/
│       ├── models.py         ← Student model
│       ├── serializers.py    ← DRF serializer
│       ├── views.py          ← API endpoints
│       └── urls.py
└── frontend/                 ← React + Vite project
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── main.jsx
        └── App.jsx           ← All pages in one file
```

---

## 🚀 Setup & Run

### 1. Backend (Django)

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# (Optional) Seed sample students
python seed.py

# Start server → http://127.0.0.1:8000
python manage.py runserver
```

### 2. Frontend (React)

```bash
cd frontend

# Install dependencies
npm install

# Start dev server → http://localhost:3000
npm run dev
```

Then open **http://localhost:3000** in your browser. 🎉

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/api/students/` | List all students |
| POST   | `/api/students/` | Create a student |
| GET    | `/api/students/:id/` | Get one student |
| PUT    | `/api/students/:id/` | Update a student |
| DELETE | `/api/students/:id/` | Delete a student |

### Example Response — GET `/api/students/`
```json
{
  "students": [
    {
      "id": 1,
      "first_name": "Aisha",
      "last_name": "Patel",
      "email": "aisha.patel@edu.com",
      "created_at": "2024-01-15T10:30:00Z",
      "updated_at": "2024-01-15T10:30:00Z"
    }
  ],
  "count": 1
}
```

---

## 🛠️ Tech Stack

- **Backend**: Python 3.10+, Django 4.2, Django REST Framework, SQLite
- **Frontend**: React 18, Vite 4, CSS-in-JS (inline styles)
- **Fonts**: DM Sans (Google Fonts)
- **Icons**: Custom SVG icons (no external icon library needed)

---

## 💡 Improvements Over Basic Version

1. **Stats cards** — shows total / active / new counts
2. **Live search** — filter students without page reload
3. **Color-coded avatars** — each student gets a unique color
4. **Toast notifications** — success/error feedback on every action
5. **Confirmation modal** — prevents accidental deletes
6. **Rich profile view** — dedicated Student ID, styled profile banner
7. **Validation** — form fields validated before submit
8. **Offline fallback** — works with seed data if API is not running
9. **Beautiful sidebar layout** — professional admin panel feel
