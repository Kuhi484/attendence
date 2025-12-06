# System Architecture Diagram

## Before (LocalStorage - Data Lost on Refresh)
```
┌─────────────────────────────────────────────────────┐
│           Browser (Your Computer)                   │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌──────────────────────────────────────────────┐  │
│  │         index.html                           │  │
│  │  (Sidebar, Forms, Tables, Dashboard)         │  │
│  └──────────────────────────────────────────────┘  │
│                    ↓                                 │
│  ┌──────────────────────────────────────────────┐  │
│  │         app.js (JavaScript)                  │  │
│  │  ❌ OLD: Used localStorage only              │  │
│  └──────────────────────────────────────────────┘  │
│                    ↓                                 │
│  ┌──────────────────────────────────────────────┐  │
│  │      localStorage (Browser Memory)           │  │
│  │  ❌ Data LOST when:                          │  │
│  │     - Page is refreshed (F5)                 │  │
│  │     - Browser is closed                      │  │
│  │     - Cache is cleared                       │  │
│  └──────────────────────────────────────────────┘  │
│                                                     │
└─────────────────────────────────────────────────────┘
```

---

## After (MySQL Database - Data Permanent)
```
┌──────────────────────────────────┐    ┌──────────────────────────────────┐
│    Browser (Your Computer)       │    │    Server (XAMPP/localhost)      │
├──────────────────────────────────┤    ├──────────────────────────────────┤
│                                  │    │                                  │
│  ┌────────────────────────────┐  │    │  ┌──────────────────────────┐   │
│  │      index.html            │  │    │  │   Apache Web Server      │   │
│  │ (Forms, Tables, Dashboard) │  │    │  │                          │   │
│  └────────────────────────────┘  │    │  │ ├─ config.php            │   │
│              ↓                    │    │  │ ├─ api_students.php      │   │
│  ┌────────────────────────────┐  │    │  │ ├─ api_attendance.php    │   │
│  │      app.js (JavaScript)   │  │    │  │ └─ index.html            │   │
│  │ ✅ NEW: Uses API endpoints │  │    │  │                          │   │
│  └────────────────────────────┘  │    │  └──────────────────────────┘   │
│              ↓                    │    │              ↓                   │
│  ┌────────────────────────────┐  │    │  ┌──────────────────────────┐   │
│  │   Fetch/AJAX calls         │  │    │  │   PHP API Layer          │   │
│  │                            │  │    │  │ (Process requests)       │   │
│  │ Send JSON requests ──────────────→ │ │                          │   │
│  │ Receive JSON responses ←──────────── │  ├─ GET/POST handlers     │   │
│  │                            │    │  │  ├─ Input validation        │   │
│  └────────────────────────────┘  │    │  │ └─ Database queries      │   │
│                                  │    │  └──────────────────────────┘   │
│                                  │    │              ↓                   │
│                                  │    │  ┌──────────────────────────┐   │
│                                  │    │  │   MySQL Database         │   │
│                                  │    │  │ (Permanent Storage)      │   │
│                                  │    │  │                          │   │
│                                  │    │  │ ✅ Database:             │   │
│                                  │    │  │   attendence_system      │   │
│                                  │    │  │                          │   │
│                                  │    │  │ ✅ Tables:               │   │
│                                  │    │  │   • student              │   │
│                                  │    │  │   • attendance           │   │
│                                  │    │  │                          │   │
│                                  │    │  │ ✅ Data PERSISTS:        │   │
│                                  │    │  │   - Page refresh         │   │
│                                  │    │  │   - Browser close        │   │
│                                  │    │  │   - Computer restart     │   │
│                                  │    │  └──────────────────────────┘   │
│                                  │    │                                  │
└──────────────────────────────────┘    └──────────────────────────────────┘
```

---

## Data Flow - Adding a Student

```
USER SUBMITS FORM
     ↓
┌─────────────────────────────────────┐
│ JavaScript (app.js)                 │
│ • Validates input                   │
│ • Collects form data                │
│ • Creates JSON payload              │
└─────────────────────────────────────┘
     ↓
┌─────────────────────────────────────┐
│ Fetch API Call (HTTP POST)          │
│ POST /api_students.php?action=add   │
│ Body: {                             │
│   name: "John",                     │
│   fatherName: "Ahmed",              │
│   phone: "123456789",               │
│   course: "Computer Science",       │
│   semester: "1"                     │
│ }                                   │
└─────────────────────────────────────┘
     ↓ (Network Request)
┌─────────────────────────────────────┐
│ Server: api_students.php            │
│ • Receives JSON                     │
│ • Validates data                    │
│ • Escapes strings (SQL injection)   │
│ • Builds SQL INSERT query           │
└─────────────────────────────────────┘
     ↓
┌─────────────────────────────────────┐
│ MySQL Query:                        │
│ INSERT INTO student (               │
│   student_name,                     │
│   father_name,                      │
│   phone,                            │
│   course,                           │
│   semester                          │
│ ) VALUES (...)                      │
└─────────────────────────────────────┘
     ↓
┌─────────────────────────────────────┐
│ MySQL Database                      │
│ • Creates new record                │
│ • Assigns auto ID                   │
│ • Stores permanently                │
│ • Sets created_at timestamp         │
└─────────────────────────────────────┘
     ↓
┌─────────────────────────────────────┐
│ PHP returns JSON response:          │
│ {                                   │
│   "success": true,                  │
│   "id": 5,                          │
│   "message": "Student added..."     │
│ }                                   │
└─────────────────────────────────────┘
     ↓ (Network Response)
┌─────────────────────────────────────┐
│ JavaScript receives response        │
│ • Checks success flag               │
│ • Shows success message             │
│ • Reloads students from database    │
│ • Updates page/tables               │
└─────────────────────────────────────┘
     ↓
PAGE UPDATED WITH NEW STUDENT
(Even after refresh - still in database!)
```

---

## Data Flow - Loading Data on Page Load

```
PAGE LOADS
     ↓
┌─────────────────────────────────────────┐
│ DOMContentLoaded Event                  │
│ app.js: document.addEventListener()     │
└─────────────────────────────────────────┘
     ↓
┌─────────────────────────────────────────┐
│ checkAuth()                             │
│ Check if user is logged in              │
└─────────────────────────────────────────┘
     ↓
┌─────────────────────────────────────────┐
│ await loadStoredData()                  │
│ (This is now ASYNC - waits for database)│
└─────────────────────────────────────────┘
     ├─→ Fetch 1: GET /api_students.php?action=getAll
     │      ↓
     │   MySQL returns: all students from database
     │      ↓
     │   stores in: students[] array
     │
     ├─→ Fetch 2: GET /api_attendance.php?action=getAll
     │      ↓
     │   MySQL returns: all attendance records
     │      ↓
     │   stores in: attendanceRecords[] array
     │
     ↓
┌─────────────────────────────────────────┐
│ When both fetches complete:             │
│ renderStudentTable()                    │
│ updateDashboardCounts()                 │
│ setupAddStudentForm()                   │
│ setupAttendanceSection()                │
│ setupReportsSection()                   │
│ All other initializations...            │
└─────────────────────────────────────────┘
     ↓
PAGE FULLY LOADED WITH ALL DATA
(From MySQL database - Fresh data every time!)
```

---

## File Relationships

```
┌────────────────────────────────────────────────────────────────┐
│                     Frontend (Browser)                         │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  index.html ──────────────────────────┐                       │
│  (User Interface)                     │                       │
│                         ┌─────────────┴──────────┐            │
│                         ↓                        ↓            │
│   app.js           style.css                login.html        │
│   (Logic &         (Styling)              (Login page)        │
│    Interactivity)                                             │
│         │                                                     │
│         └─────────────────────┬──────────────────────────┐   │
│                               ↓                          ↓   │
├────────────────────────────────────────────────────────────────┤
│                 API Calls via HTTP (JSON)                     │
├────────────────────────────────────────────────────────────────┤
│                       Backend (Server)                        │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  config.php ───────────────────────────────────────┐          │
│  (DB Credentials)                                 │          │
│         │                                         │          │
│         └──────────────┬──────────────────────────┘          │
│                        ↓                                      │
│    api_students.php          api_attendance.php               │
│    GET/POST requests         GET/POST requests               │
│         │                           │                        │
│         └──────────────┬────────────┘                        │
│                        ↓                                      │
│  ┌──────────────────────────────────────────────┐            │
│  │     MySQL Database Connection                │            │
│  │     (via config.php credentials)             │            │
│  └──────────────────────────────────────────────┘            │
│                        ↓                                      │
│  ┌──────────────────────────────────────────────┐            │
│  │     MySQL Database: attendence_system        │            │
│  │                                              │            │
│  │  ┌──────────────┐    ┌──────────────────┐  │            │
│  │  │ student      │    │ attendance       │  │            │
│  │  │ table        │    │ table            │  │            │
│  │  ├──────────────┤    ├──────────────────┤  │            │
│  │  │ id           │    │ id               │  │            │
│  │  │ name         │    │ student_id (FK)  │  │            │
│  │  │ fatherName   │    │ date             │  │            │
│  │  │ phone        │    │ status           │  │            │
│  │  │ course       │    │ created_at       │  │            │
│  │  │ semester     │    │                  │  │            │
│  │  │ created_at   │    │                  │  │            │
│  │  └──────────────┘    └──────────────────┘  │            │
│  │         ↑                    ↑              │            │
│  │         └────────────────────┘              │            │
│  │          Foreign Key Link                   │            │
│  └──────────────────────────────────────────────┘            │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

---

## Why This Architecture is Better

| Aspect | Before (localStorage) | After (MySQL) |
|--------|----------------------|---------------|
| **Data Persistence** | Lost on refresh ❌ | Permanent ✅ |
| **Storage Limit** | ~5-10MB per site | Unlimited |
| **Security** | Not secure ❌ | Secure ✅ |
| **Multi-Device** | Local only ❌ | Accessible from server ✅ |
| **Backup** | Manual copy ❌ | Automatic ✅ |
| **Scalability** | Limited ❌ | Unlimited ✅ |
| **Reports** | Hard to generate ❌ | Easy with SQL ✅ |

---

## Key Technologies Used

```
Frontend:
├─ HTML5        (Structure)
├─ CSS3         (Styling)
├─ JavaScript   (Interactivity & API calls)
├─ Fetch API    (HTTP communication)
└─ JSON         (Data format)

Backend:
├─ PHP 7.x      (Server-side logic)
├─ MySQL 5.7+   (Database)
├─ mysqli       (PHP MySQL driver)
└─ REST API     (HTTP endpoints)

Infrastructure:
├─ XAMPP        (Local development server)
├─ Apache       (Web server)
└─ phpMyAdmin   (Database management)
```

---

**Architecture updated from localStorage to MySQL on: 2025-12-06**
