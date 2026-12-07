# A.G. Thineth Thathsara — Teacher LMS & Academy Platform

A full-stack Learning Management System and Academy Platform built with **Next.js 15 (App Router, TypeScript)**, **Tailwind CSS**, **Lucide Icons**, **Prisma + SQLite**, and **Role-Based JWT Authentication** (`teacher` vs. `student`).

## Features

- **Student Registration & Verification (`/register`)**:
  - Collects Full Name, Email, Password, Phone, Sri Lankan NIC Number, Residential Address, Clear Profile Photo, and NIC Front/Back Photos.
  - 6-digit OTP verification, automatic unique **6-digit numeric Student ID** generation, and automated welcome email dispatch.
- **Role-Based Authentication (`/login`, `/teacher-login`)**:
  - Students sign in with their 6-digit Student ID + Password (includes Email + NIC recovery).
  - Strict middleware and API-level isolation for the **Teacher Admin** (`role === 'teacher'`).
- **Student Dashboard & Portals (`/dashboard`)**:
  - **Overview**: Upcoming Live Zoom Classes with countdowns, Enrolled Classes, Attendance Percentage progress ring/bar, and Exam Report Table.
  - **Live Zoom & Recorded Lessons**: One-click Zoom join (auto-records attendance) + categorized recorded lessons with downloadable notes.
  - **Payment Portal**: Online Card Checkout (PayHere / Stripe ready) and Bank Slip Upload supporting all 14 Sri Lankan banks (BOC, People's Bank, Commercial Bank, HNB, Sampath, Seylan, NTB, NDB, DFCC, Pan Asia, Union Bank, Amana, Cargills, NSB).
  - **Exam Portal**: Live countdown timer, online MCQs, answer script document upload, and marks/rank/remarks table.
  - **Courier & SL Post Tracking**: 4-stage dispatch tracking (`Packed` → `Handed to Courier/SL Post` → `In Transit` → `Delivered`) for SL Post, Prompt Xpress, Domex, Certis Lanka, Grasshoppers, and Pronto.
  - **24/7 AI Tutor**: Lesson Q&A, summaries, and practice questions (Gemini API + built-in fallback).
  - **About & Help Center (`/about`, `/help`)**: Teacher-editable About page, searchable FAQs, and support ticket form.
- **Private Teacher Admin Dashboard (`/admin`)**:
  - Strictly hidden from students.
  - Student NIC/photo approval, Sri Lankan bank slip verification, Zoom & recording management, timed exam creation & grading, SL Post/courier dispatch management, About page editor, and **Private Topmate.io Hub** (`https://topmate.io/agthineth_thathsara/`).

## Getting Started

1. **Clone the repository and install dependencies**
   ```bash
   git clone <your-repo-url>
   cd Thinethweb
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Update `JWT_SECRET` in `.env` (and optionally `SMTP_*`, `GEMINI_API_KEY`, or payment keys).

3. **Initialize the database and seed demo data**
   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Demo Credentials (from `prisma/seed.mjs`)

- **Teacher Admin** (`/teacher-login`): `teacher@thinethacademy.lk` / `Teacher@2026`
- **Demo Student** (`/login`): Student ID `482910` / `Student@2026`
"# thinethwebart-lms" 
