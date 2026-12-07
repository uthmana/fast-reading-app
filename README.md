# 🚀 Fast Reading App (Hızlı Okuma Platformu)

A comprehensive, institutional-grade web platform designed to enhance reading speed, comprehension, visual perception, and cognitive skills. Built with modern web technologies, it features role-based access control (Admin, Subscriber/Institution, Teacher, and Student), interactive exercises, performance tracking, dynamic certificate generation, and subscription/franchise management.

---

## ✨ Key Features

### 👤 Role-Based Portals & Dashboards
- **Admin**: Full system management, user administration, tenant/subscriber oversight, and data transfers.
- **Subscriber / Institution**: Manage classes, teachers, student rosters, billing, and institutional subscriptions.
- **Teacher**: Monitor student performance, assign lessons/exercises, and track comprehension metrics.
- **Student Portal**:
  - **Dersler (Lessons)**: Structured learning paths and progressive modules.
  - **Göz Egzersizleri (Eye Exercises)**: Vision expansion, saccadic movements, and fixation drills.
  - **Beyin Egzersizleri (Brain Exercises)**: Cognitive speed and mental agility training.
  - **Kelime Egzersizleri (Word Exercises)**: Vocabulary building and rapid word recognition.
  - **Metin Egzersizleri (Text Exercises)**: Speed reading practice with adjustable speeds and word counts.
  - **Okuma Anlama Testleri (Reading Comprehension Tests)**: Quizzes assessing comprehension rates and Words Per Minute (WPM), scored on the server.
  - **Progress tracking**: Speed, comprehension and level charts, plus lesson progress.
  - **Focus music**: A background playlist of public-domain classical recordings.

### 🎓 Certificate Generation
- Students who finish every exercise of every lesson can view and export a completion certificate (`/sertifika`, PDF/image export).
- Each certificate carries a QR code with a signed link, so anyone can verify it publicly without the serial number being guessable.

### 🌐 Landing & Corporate Pages
- Public-facing marketing pages, corporate overview, franchise applications (`/bayilik`), trial class registrations (`/basvur`), blog posts with dynamic slugs, and contact information.
- SEO: OpenGraph/Twitter metadata, JSON-LD, `robots.txt` and a generated `sitemap.xml`.

---

## 🛠️ Tech Stack

- **Framework**: [Next.js 14](https://nextjs.org/) (React 18 with App Router)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Database & ORM**: MySQL with [Prisma ORM](https://www.prisma.io/)
- **Authentication**: NextAuth.js (credentials provider, JWT sessions, role-based middleware)
- **UI & Animations**: Framer Motion, React Icons, ApexCharts, React Calendar, TanStack Table, custom SVG speed gauge
- **Export & Utilities**: jsPDF, `html-to-image`, `file-saver`, `xlsx`, `qrcode.react`

---

## 📁 Project Structure

```tree
fast-reading-app/
├── app/
│   ├── (admin)/         # Admin dashboard & management panels
│   ├── (auth)/          # Authentication (Student & Institution logins)
│   ├── (landing)/       # Public marketing, blog, franchise, & contact pages
│   ├── (student)/       # Student learning portal (exercises, tests, lessons)
│   ├── (certificate)/     # Certificate generation & viewing module
│   ├── api/             # Next.js API route handlers (users, articles, attempts, etc.)
│   ├── robots.ts        # robots.txt
│   └── sitemap.ts       # sitemap.xml (landing pages + blog posts)
├── docs/                # Content docs (video scripts, AI video prompts)
├── prisma/
│   ├── schema.prisma    # Database schema (Models: User, Student, Lesson, Article, etc.)
│   ├── seed.ts          # Seeds menus, lessons, exercises, articles, words
│   └── mockData.ts      # Seed data
├── public/              # Static assets (images, fonts, music, favicons)
├── scripts/
│   └── api-security-test.mjs  # API auth / tenant-scoping checks
├── middleware.ts        # Auth & role redirects for pages and /api
└── package.json         # Project dependencies & scripts
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v18+ recommended)
- **MySQL** Database server

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd fast-reading-app
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   Create a `.env` file in the root directory and add your MySQL connection string and auth secrets:
   ```env
   DATABASE_URL="mysql://user:password@localhost:3306/fast_reading_db"
   NEXTAUTH_SECRET="your-nextauth-secret"
   NEXTAUTH_URL="http://localhost:3000"
   # Optional: key for certificate verification links (defaults to NEXTAUTH_SECRET)
   CERTIFICATE_SECRET="your-certificate-secret"
   ```

4. Generate the Prisma client, sync the schema and seed the data:
   ```bash
   npx prisma generate
   npx prisma db push
   npx prisma db seed
   ```

5. Run the development server:
   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

---

## 📜 Scripts

- `npm run dev` — Starts the development server.
- `npm run build` — Generates Prisma client and builds the Next.js application for production.
- `npm run start` — Starts the production server.
- `npm run lint` — Runs ESLint (`next/core-web-vitals`). `next build` fails on lint errors.
- `npm run lint:fix` — Same, with automatic fixes.
- `npm run test:api` — Checks API authentication, roles, filters and tenant scoping against a running server (start `npx next dev -p 3126` first, or pass a base URL). It only sends requests that must be rejected, so it changes no data.
- `npx tsc --noEmit` — Type-check.

A Husky pre-commit hook runs ESLint on staged files and blocks the commit on errors. `npm install` installs it.

---

## 📄 License

This project is proprietary and confidential.
