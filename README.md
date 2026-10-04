# ⚡ R. NIPEKSHA — Electrician Employee Management System

**Owner: J. RAJAMANICKAM**

A modern, production-grade, full-stack web application designed specifically for **R. NIPEKSHA** (Owner: **J. RAJAMANICKAM**) to streamline electrician employee management, daily attendance, shift logging, transparent GPS work session tracking, automated payroll calculation, and mobile workforce coordination.

![License](https://img.shields.io/badge/License-MIT-blue.svg)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.3.4-brightgreen.svg)
![React](https://img.shields.io/badge/React-18.3.1-blue.svg)
![Vite](https://img.shields.io/badge/Vite-5.4.10-purple.svg)
![MySQL](https://img.shields.io/badge/MySQL-8.0-orange.svg)
![Leaflet](https://img.shields.io/badge/Maps-Leaflet%20OSM-green.svg)

---

## 🌟 Key Highlights & Business Capabilities

### 🏢 1. Business & Owner Profile
- **Company Branding**: "R. NIPEKSHA" displayed consistently across browser titles, login screens, headers, sidebars, salary payslips, and exported reports.
- **Configurable Owner**: "J. RAJAMANICKAM" stored in database business profile and manageable via the Settings portal.
- **Timezone & Locale**: All dates and timestamps are strictly generated in Indian Standard Time (`Asia/Kolkata`) with Indian date formatting (`DD-MM-YYYY`).

### 👑 2. Owner / Admin Portal (`ROLE_ADMIN`)
- **Executive Operations Dashboard**: Real-time snapshot with 8 core KPI counters:
  - 1. **Total Registered Employees**
  - 2. **Present Today**
  - 3. **Absent Today**
  - 4. **Half Day Today**
  - 5. **Leave Today**
  - 6. **Currently Working on Site**
  - 7. **Completed Work Sessions Today**
  - 8. **Today's Total Shifts Worked** (e.g. `5.5` shifts)
  - Plus live **Today's Crew Attendance Table** with real-time status and work times.
- **Employee Directory (CRUD)**:
  - Add, edit, view, and toggle active/inactive status of electricians
  - Record per-shift rates (`₹/shift`), skills/specializations (Wiring, Solar, Panels, Maintenance), emergency contact info, and joining date
- **Daily Batch Attendance**:
  - Mark daily attendance for the entire crew with 1 click (`PRESENT`, `HALF_DAY`, `ABSENT`, `ON_LEAVE`)
  - Automatically allocates shift weights (`1.0` for full day, `0.5` for half day, `0.0` for absent)
  - Date picker to review or backfill past dates
- **Live Work Logs**:
  - Monitor on-site jobs in real time: who is working, site location, start time, and live duration counter
  - Filter by date, status (`IN_PROGRESS`, `COMPLETED`), or specific employee
- **Interactive GPS Map (Leaflet & OpenStreetMap)**:
  - Visual map showing GPS coordinates recorded when electricians start and complete work sessions
  - Markers with electrician photo/name, site notes, timestamp, and a direct **Google Maps Navigation** link
- **Automated Payroll Engine**:
  - Calculates gross and net salaries automatically:
    $$\text{Shift Salary} = \text{Total Shifts} \times \text{Salary Per Shift}$$
    $$\text{Final Salary} = \text{Shift Salary} + \text{Overtime} + \text{Bonus} - \text{Advance} - \text{Deductions}$$
  - Full support for logging salary advances, performance bonuses, and penalty deductions
  - 1-click salary finalization and status tracking (`PENDING` $\rightarrow$ `PAID`)
  - **Printable Payslip Modal** formatted for professional PDF generation or physical receipt printing
- **Comprehensive Reports**:
  - Filter reports by **Daily**, **Weekly**, or **Monthly** intervals
  - View aggregate shift counts, attendance percentages, and gross payroll breakdown
  - **One-click CSV Export** for accounting and external reporting

---

### 📱 Electrician / Employee Mobile Portal (`ROLE_EMPLOYEE`)
- **Mobile-First Experience**: Clean, responsive, dark-mode glassmorphic interface tailored for electricians on mobile devices.
- **Job Site Start/End Work with GPS**:
  - One-tap **"Start Work"** button that captures device GPS coordinates via browser geolocation with visible confirmation
  - Prompt to enter job site notes / customer name (e.g., *"Apartment 4B main breaker replacement"*)
  - **"End Work"** button with final GPS capture and shift confirmation (Full Shift `1.0`, Half Shift `0.5`, Overtime `1.5`)
- **Live Job Timer**: Floating work timer displaying active elapsed duration while on the job site.
- **Personal Dashboard**:
  - Daily greeting with live Indian Standard Time (IST) clock and day
  - Today's shift and earnings estimator
  - Current month accumulated shifts and projected payout
- **My Attendance & History**: Filter and review personal monthly attendance records, half-days, and total logged shifts.
- **My Salary & Payslips**: Confidential review of personal salary statements, breakdown of advances, bonuses, deductions, and payment status.
- **Profile Management**: Update phone number, emergency contact, and view skill profile.
- **Strict Data Isolation**: Electricians are strictly barred from viewing or editing other employees' records, payroll, or business revenues.

---

## 🔐 Pre-Seeded Demo Accounts

The database comes pre-populated with realistic electrician crew data and initial work sessions:

| Role | Username | Password | Full Name | Specialization | Shift Rate |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Owner / Admin** | `admin` | `admin123` | **Shop Owner / Admin** | Business Management | — |
| **Electrician** | `kumar` | `kumar123` | Kumar Selvam | Residential & Commercial | ₹650 / shift |
| **Electrician** | `ravi` | `ravi123` | Ravi Chandran | House Wiring & Conduit | ₹550 / shift |
| **Electrician** | `mani` | `mani123` | Mani Maran | Industrial Switchgears | ₹700 / shift |
| **Electrician** | `suresh` | `suresh123` | Suresh Kumar | Maintenance & Repair | ₹500 / shift |
| **Electrician** | `priya` | `priya123` | Priya Sundaram | Safety Audits & Inspection | ₹600 / shift |
| **Electrician** | `karthik` | `karthik123` | Karthik Raja | Solar Rooftop & Inverters | ₹650 / shift |

> 💡 **Tip**: The login page includes quick **1-Click Demo Login** buttons for instant testing as Owner, Kumar, or Ravi without typing credentials.

---

## 🏗️ Architecture & Technology Stack

### Backend
- **Language & Runtime**: Java 21+ (Compatible with Java 17 - 26)
- **Framework**: Spring Boot 3.3.4
- **Security**: Spring Security with Stateless JWT (`io.jsonwebtoken:jjwt-api:0.12.6`), BCrypt password encoder
- **Database Access**: Spring Data JPA / Hibernate 6
- **Database**: MySQL 8.0 (`electrician_db`)
- **Build Tool**: Apache Maven (Maven Wrapper `mvnw.cmd` included)
- **Timezone**: Indian Standard Time (`Asia/Kolkata`)
- **Currency**: Indian Rupee (`₹` INR)

### Frontend
- **Framework**: React 18.3.1 with Vite 5.4.10
- **Routing**: React Router DOM v6
- **Icons**: Lucide React
- **Mapping**: Leaflet v1.9.4 + React-Leaflet v4.2.1 (OpenStreetMap tiles + Google Maps navigation links)
- **Styling**: Vanilla CSS Design System with CSS variables (Gold/Amber `#F59E0B`, Slate `#0B0F19`/`#1E293B`, glassmorphism, responsive cards)
- **HTTP Client**: Axios with JWT request interceptor and 401 automatic redirect

---

## 📁 Repository Structure

```
Electrician/
├── backend/
│   ├── mvnw.cmd                              # Maven Wrapper for Windows
│   ├── pom.xml                               # Spring Boot 3.3.4 dependencies
│   └── src/
│       ├── main/
│       │   ├── java/com/electrician/
│       │   │   ├── ElectricianManagementApplication.java
│       │   │   ├── config/
│       │   │   │   ├── DataInitializer.java  # Auto-seeds Admin & 6 Electricians
│       │   │   │   └── SecurityConfig.java   # Spring Security & CORS
│       │   │   ├── controller/               # REST Endpoints
│       │   │   │   ├── AuthController.java
│       │   │   │   ├── EmployeeController.java
│       │   │   │   ├── AttendanceController.java
│       │   │   │   ├── WorkLogController.java
│       │   │   │   ├── SalaryController.java
│       │   │   │   ├── LocationController.java
│       │   │   │   ├── DashboardController.java
│       │   │   │   └── ReportController.java
│       │   │   ├── entity/                   # JPA Entities & Enums
│       │   │   │   ├── User.java
│       │   │   │   ├── Employee.java
│       │   │   │   ├── Attendance.java
│       │   │   │   ├── WorkLog.java
│       │   │   │   └── SalaryRecord.java
│       │   │   ├── repository/               # Spring Data JPA Repositories
│       │   │   ├── security/                 # JwtUtils, UserPrincipal, Filters
│       │   │   ├── service/                  # Core Business & Calculation Logic
│       │   │   └── exception/                # Global exception handling
│       │   └── resources/
│       │       └── application.properties    # MySQL & JWT configuration
│       └── test/                             # Business Logic & Salary Unit Tests
│
├── frontend/
│   ├── package.json                          # Vite + React dependencies
│   ├── vite.config.js                        # Dev proxy to http://localhost:8080
│   ├── index.html                            # HTML entry point with fonts & meta
│   └── src/
│       ├── App.jsx                           # Application routes & role protection
│       ├── main.jsx                          # React DOM bootstrap
│       ├── components/                       # Shared UI components
│       │   ├── Navbar.jsx                    # Live IST clock & user status
│       │   ├── Sidebar.jsx                   # Desktop navigation
│       │   ├── MobileNav.jsx                 # Mobile bottom navigation bar
│       │   ├── StatCard.jsx                  # KPI indicator card
│       │   ├── StatusBadge.jsx               # Color-coded status badge
│       │   ├── Modal.jsx                     # Accessible modal dialog
│       │   └── LocationMap.jsx               # Interactive Leaflet GPS map
│       ├── pages/                            # Owner & Electrician views
│       │   ├── LoginPage.jsx
│       │   ├── AdminDashboard.jsx
│       │   ├── EmployeesPage.jsx
│       │   ├── EmployeeDetailPage.jsx
│       │   ├── AttendancePage.jsx
│       │   ├── WorkLogsPage.jsx
│       │   ├── LocationsPage.jsx
│       │   ├── SalaryPage.jsx
│       │   ├── ReportsPage.jsx
│       │   ├── SettingsPage.jsx
│       │   ├── EmployeeDashboard.jsx         # Mobile-first Electrician view
│       │   ├── EmployeeAttendancePage.jsx
│       │   ├── EmployeeWorkPage.jsx
│       │   ├── EmployeeSalaryPage.jsx
│       │   └── EmployeeProfilePage.jsx
│       ├── hooks/                            # useAuth, useGeolocation, useToast
│       ├── services/                         # Axios API service layer
│       ├── styles/
│       │   └── index.css                     # Complete CSS design system
│       └── utils/                            # Currency (₹), Date & CSV exporters
│
└── README.md                                 # Full documentation
```

---

## 🗄️ Database Entity-Relationship Model

```mermaid
erDiagram
    USERS ||--o| EMPLOYEES : "has profile"
    EMPLOYEES ||--o{ ATTENDANCE : "logs daily"
    EMPLOYEES ||--o{ WORK_LOGS : "performs"
    EMPLOYEES ||--o{ SALARY_RECORDS : "receives"

    USERS {
        bigint id PK
        string username UK
        string password "BCrypt Hash"
        string role "ROLE_ADMIN, ROLE_EMPLOYEE"
        boolean active
        datetime created_at
    }

    EMPLOYEES {
        bigint id PK
        bigint user_id FK
        string full_name
        string phone
        string email
        string address
        string emergency_contact
        decimal salary_per_shift "Rate in INR (₹)"
        string status "ACTIVE, INACTIVE"
        string skills
        date joining_date
    }

    ATTENDANCE {
        bigint id PK
        bigint employee_id FK
        date date
        string day_of_week
        string status "PRESENT, HALF_DAY, ABSENT, ON_LEAVE"
        decimal shifts_worked "1.0, 0.5, 0.0"
        time check_in_time
        time check_out_time
        string notes
    }

    WORK_LOGS {
        bigint id PK
        bigint employee_id FK
        datetime start_time
        datetime end_time
        double start_latitude
        double start_longitude
        string start_location_name
        double end_latitude
        double end_longitude
        string end_location_name
        string work_description
        string status "IN_PROGRESS, COMPLETED"
        decimal shifts_earned
        int duration_minutes
    }

    SALARY_RECORDS {
        bigint id PK
        bigint employee_id FK
        int month
        int year
        decimal total_shifts
        decimal salary_per_shift
        decimal base_shift_salary
        decimal overtime_pay
        decimal bonus
        decimal advance_taken
        decimal deductions
        decimal final_salary
        string payment_status "PENDING, PAID"
        date payment_date
        string notes
    }
```

---

## 🚀 Setup & Installation Guide

### Prerequisites
- **Java**: JDK 17, 21, or newer installed and on `PATH` (`java -version`)
- **Node.js**: v18.0.0 or v20+ (`node -v`)
- **MySQL**: 8.0 running on `localhost:3306`

### 1. Database Setup
Create the MySQL database if it does not already exist:
```sql
CREATE DATABASE electrician_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Update your database credentials in `backend/src/main/resources/application.properties` (or set environment variables):
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/electrician_db?useSSL=false&serverTimezone=Asia/Kolkata&allowPublicKeyRetrieval=true
spring.datasource.username=root
spring.datasource.password=YOUR_PASSWORD
```

### 2. Run the Spring Boot Backend
Open a terminal in the `backend/` directory:
```bash
cd backend
.\mvnw.cmd spring-boot:run
```
*The application starts at `http://localhost:8080`. On first run, Hibernate generates the schema and `DataInitializer` automatically inserts the demo owner and 6 electricians with work history.*

To run tests:
```bash
cd backend
.\mvnw.cmd test
```

### 3. Run the React Frontend
Open a separate terminal in the `frontend/` directory:
```bash
cd frontend
npm install
npm run dev
```
*The Vite development server will open at `http://localhost:5173` with automatic proxying of `/api` requests to `http://localhost:8080`.*

---

## 📡 REST API Reference

All requests (except `/api/auth/login`) require a Bearer token in the `Authorization` header:
`Authorization: Bearer <jwt_token>`

### 🔑 Authentication
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Public | Authenticate user & receive JWT token + role |
| `GET` | `/api/auth/me` | Authenticated | Retrieve current user profile & permissions |

### 👥 Employees (`ROLE_ADMIN`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/employees` | Admin | Get list of all employees (supports `?search=&status=`) |
| `GET` | `/api/employees/{id}` | Admin / Self | Get employee details by ID |
| `POST` | `/api/employees` | Admin | Register new employee & generate login credentials |
| `PUT` | `/api/employees/{id}` | Admin / Self | Update employee details and shift rates |
| `DELETE` | `/api/employees/{id}` | Admin | Deactivate employee |

### 📅 Attendance
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/attendance` | Admin | Get crew attendance for date (`?date=YYYY-MM-DD`) |
| `POST` | `/api/attendance/batch` | Admin | Batch mark/update attendance for all employees |
| `POST` | `/api/attendance` | Admin | Mark attendance for single employee |
| `GET` | `/api/attendance/my` | Employee | Get logged-in employee's monthly attendance |
| `GET` | `/api/attendance/employee/{id}` | Admin | Get attendance history for specific employee |

### ⏱️ Work Logs & GPS Tracking
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/work-logs` | Admin | List all work sessions (`?date=&status=`) |
| `POST` | `/api/work-logs/start` | Employee / Admin | Start work session with GPS coordinates & description |
| `POST` | `/api/work-logs/end` | Employee / Admin | End work session with GPS coordinates & shift count |
| `GET` | `/api/work-logs/active` | Authenticated | Get currently active work session for logged-in user |
| `GET` | `/api/work-logs/my` | Employee | Get work log history for logged-in employee |
| `GET` | `/api/locations/active` | Admin | Get map pin coordinates for all currently active workers |
| `GET` | `/api/locations/recent` | Admin | Get GPS points of recent work sessions for map view |

### 💰 Payroll & Salary
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/salary` | Admin | Get salary records for month & year (`?month=10&year=2026`) |
| `POST` | `/api/salary/calculate` | Admin | Auto-calculate salary records based on logged shifts |
| `PUT` | `/api/salary/{id}` | Admin | Adjust salary advances, bonuses, deductions, or status |
| `GET` | `/api/salary/my` | Employee | Get personal salary slips and payment records |
| `GET` | `/api/salary/{id}/payslip` | Authenticated | Get detailed formatted payslip breakdown |

### 📊 Dashboard & Reports
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/dashboard/stats` | Admin | Overall executive stats (present, working, shifts, payroll) |
| `GET` | `/api/dashboard/employee-summary`| Employee | Electrician personal summary (today shifts, working status)|
| `GET` | `/api/reports/summary` | Admin | Summary report (`?type=DAILY|WEEKLY|MONTHLY&date=...`) |

---

## 🧮 Salary Calculation Rules & Edge Cases

The system enforces strict financial rules:
1. **Shift Accounting**:
   - `PRESENT`: Automatically counted as `1.0` shift unless specified otherwise.
   - `HALF_DAY`: Counted as `0.5` shift.
   - `ABSENT` / `ON_LEAVE`: Counted as `0.0` shift.
2. **Gross Shift Earnings**:
   $$\text{Base Shift Salary} = \text{Total Shifts} \times \text{Salary Per Shift}$$
3. **Overtime & Adjustments**:
   - Overtime hours or special weekend shifts can be awarded as direct currency additions (`overtimePay`).
   - Performance or festive bonuses can be credited (`bonus`).
   - Advances taken earlier in the month (`advanceTaken`) and deductions/penalties (`deductions`) are subtracted.
4. **Non-Negative Salary Floor**:
   $$\text{Final Salary} = \max(0, \text{Base} + \text{Overtime} + \text{Bonus} - \text{Advance} - \text{Deduction})$$
   *Deductions and advances cannot drive a net salary below ₹0.00.*

---

## 🧪 Testing

### Automated Unit & Service Tests
The backend contains automated tests verifying:
- Accurate monthly shift accumulation from daily attendance records
- Correct gross & net salary calculations with combinations of advances, overtime, and deductions
- WorkLog lifecycle (Start Work $\rightarrow$ In Progress $\rightarrow$ End Work with GPS coordinates and shift credit)
- Negative salary floor prevention

Run tests:
```bash
cd backend
.\mvnw.cmd test
```

### Production Build Verification
To ensure all frontend JSX components, CSS tokens, and dependencies build cleanly for production:
```bash
cd frontend
npm run build
```
*(Produces optimized static assets in `frontend/dist/` ready for production deployment).*

---

## 📄 License
This project is open-source and available under the [MIT License](LICENSE).
