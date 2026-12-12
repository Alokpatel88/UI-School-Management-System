# SMR / SMS Enterprise ERP — Frontend (Angular 18+)

Modern, responsive **Angular 18+** (100% Standalone Components + Signals) Enterprise School ERP UI synced with `smr-enterprise-backend-final`.

## Highlights
- **Premium Light & Midnight Dark Theme (`ThemeService`):** Ambient radial canvas, glassmorphic navigation, Indigo→Violet gradient CTAs, luminous hover cards, animated trend bars, and crisp status pills with dot indicators.
- **Complete Module Coverage (31 Standalone Components):**
  - SaaS Landing Page, Split-Screen Login, Super Admin Schools Registry
  - Executive Dashboard (`/app/dashboard`) with Class/Date filters + 1-click **Fees & Attendance PDF/Excel** exports
  - Student Directory (multi-criteria search & batch filter) + **Student 360° Vault** (Profile Photo upload/preview, Documents Vault, Multiple Parent Contacts + Consent, Activity Timeline, and 1-click **PDF Payment Receipts**)
  - Classes & Sections (1–12 Seeder), Sessions & Timetable (`/app/sessions` with Reschedule Drawer), Smart Attendance (Daily/Session Register, Monthly Reports, Low-Attendance Alerts)
  - Subjects & Exams, Marks & CBSE Merit List, Teachers & Monthly Payroll
  - Fee Structures, Fee Ledgers (Discounts, Late Fees & Idempotent Payment Drawer), Fee Analytics + Defaulters + Automated Reminder Rules (`/app/fees/reports`)
  - Parent Notifications Center (`/app/notifications`), Users & Roles, Academic Years, Notice Board

## Quick Start
```bash
npm install
ng serve
# Open http://localhost:4200 (Backend running on http://localhost:8080)
```

## Production Single-JAR Build (Zero CORS)
```bash
npm run build:prod
# Then copy dist/sms-enterprise-frontend/browser into sms-enterprise-backend/src/main/resources/static
```
