# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Turkish-language speed-reading platform (Next.js 14 App Router, React 18, Tailwind, Prisma + MySQL, NextAuth credentials). UI text, route segments and many identifiers are Turkish (e.g. `ogrenci` = student, `dersler` = lessons, `kurum-giris` = institution login, `sertifika` = certificate). Keep new routes/UI copy in Turkish to match.

## Commands

```bash
npm run dev            # dev server on :3000
npm run build          # prisma generate + next build
npm run lint           # next lint
npx tsc --noEmit       # type-check (no separate script)
npx prisma generate    # regenerate client after schema.prisma changes
npx prisma db push     # sync schema to DB (prisma/migrations is gitignored)
npx prisma db seed     # runs prisma/seed.ts via tsx (menu items, lessons, exercises, articles, words from prisma/mockData.ts)
```

There is no unit test suite. `npm run test:api` runs `scripts/api-security-test.mjs`, an HTTP check of auth, roles, `where` filters, tenant scoping and password omission against a running server (start `npx next dev -p 3126` first, or pass a base URL). It signs fake session JWTs with `NEXTAUTH_SECRET` and only sends requests that must be rejected, so it changes no data; add a case there when adding an API route or filter field. `.env` needs `DATABASE_URL` (MySQL), `NEXTAUTH_SECRET`, `NEXTAUTH_URL`. Import alias `@/*` maps to the repo root (e.g. `@/prisma/prisma`).

## Architecture

### Route groups (`app/`)

Each group is a separate app with its own layout and its own `(utils)` folder (components, hooks, helpers, constants, providers). Admin and student portals each have **their own copies** of formBuilder, popup, icons, fetchData, useFormHandler etc. — edit the one belonging to the portal you're working in.

- `(landing)` — public marketing site, blog, `basvur` (trial registration), `bayilik` (franchise), `kurumsal`.
- `(auth)` — `kurum-giris` (admin/subscriber/teacher login) and `ogrenci-giris` (student login); also hosts the NextAuth route at `app/(auth)/api/auth/[...nextauth]` with config in `authOptions.ts`.
- `(admin)/admin` — management panel used by ADMIN, SUBSCRIBER and TEACHER roles.
- `(ogrenci)/ogrenci` — student portal: lessons and exercise categories.
- `(sertifika)/sertifika` — certificate view/export.
- `app/api/*` — one `route.ts` per resource with GET/POST/PUT/DELETE handlers calling Prisma directly.

### Auth & multi-tenancy

- Roles: `ADMIN`, `SUBSCRIBER` (institution/tenant), `TEACHER`, `STUDENT`. JWT session carries `role`, `id`, `username`, `student`, and `subscriberId` (resolved in `authorize` from the user's Subscriber, Student→Subscriber, or Teacher→subscriber). Session type augmentation lives in `types/next-auth.d.ts`.
- `middleware.ts` redirects unauthenticated users to `/`, keeps everyone except ADMIN/SUBSCRIBER/TEACHER out of `/admin` (the admin `layout.tsx` checks this again server-side), and returns 401 for `/api/*` without a session (except `POST /api/registration`, used by public landing forms; `/api/auth` is excluded from the matcher).
- Every API handler starts with `requireAuth(roles?)` from `app/(auth)/api/auth/apiAuth.ts`. The same file has the ownership/tenant helpers: `sessionStudentId` (students act only on their own records; ignore client-sent student ids), `scopeWhere` / `scopeContentWhere` (merge client `where` with the caller's subscriber; content with `subscriberId: null` is global), `tenantSubscriberId` (non-admins always write their own subscriberId), and `isOwned` (check before update/delete by id).
- Passwords are plain text **on purpose** (admins copy them from the student/teacher edit forms to share with users). Admin pages get them via server-side `dataRequest.ts`; `/api` responses strip them with `omit: OMIT_PASSWORD` (same file).
- Student server components must not `fetch` their own `/api` (no cookie is forwarded, so it returns 401). Use the Prisma helpers in `app/(ogrenci)/ogrenci/(utils)/api/` instead.
- Admin per-page permissions: `app/(admin)/admin/(utils)/authHandler/authPermissions.ts` maps role → page key → `view/create/edit/delete`. Server pages call `getAuthHandlerServer("<pageKey>")` and pass the resulting `authData` (`canView`, `canCreate`, …, `userData`) to the client component.
- Tenant scoping is by `subscriberId`: non-ADMIN queries filter by the session's `subscriberId`; ADMIN sees everything.

### Admin page pattern

`admin/<resource>/page.tsx` (server) → `getAuthHandlerServer` + a fetcher from `(utils)/lib/dataRequest.ts` (Prisma queries, role/subscriber scoped) → `<Resource>Client.tsx` (client) rendering `tableBuilder` (TanStack Table) and `formBuilder`. Form field definitions live in `formBuilder/formFields.ts`; client-side mutations go through `fetchData` to `/api/<resource>`; option loaders are in `formBuilder/formRequest.ts`. Sidebar routes are in `(utils)/constants/routes.tsx`.

### Student exercises & lessons

- Exercise category pages (`goz-egzersizleri`, `beyin-egzersizleri`, `kelime-egzersizleri`, `metin-egzersizleri`, `okuma-anlama-testleri`) use `[slug]` routes. The slug is the exercise `pathName`, dispatched by the switch in `(utils)/components/exercises/index.tsx` (`RenderExercise`). Adding an exercise = new component + a case there + a `MenuSubItem`/`Exercise` row (seeded from `prisma/mockData.ts`).
- The student sidebar menu comes from the DB (`MenuItem`/`MenuSubItem`, via `(utils)/api/getMenuItems.ts`), not from code constants.
- Lessons: each student owns `Lesson` rows containing `LessonExercise` rows (`pathName`, `minDuration`, `isDone`, `config` JSON). `config` is an array of per-`StudyGroup` settings; `getLessonExerciseData` picks the entry matching the student's study group and maps `level` through `speedMap` (`(utils)/constants/constants.ts`). A lesson exercise is opened via `?q=<lessonExerciseId>`.
- Exercise settings UI is driven by `controlPanel/controlBuilder` (`controlFields.ts`).
- Test results (WPM, correct answers, `variant` FASTREADING/COMPREHENSION) are stored as `Attempt` rows via `/api/attempts`; progress pages and `/api/progressSummary` read them.

### Data layer notes

- Use the singleton client from `prisma/prisma.ts`.
- API routes convert Prisma errors with `extractPrismaErrMsg` (`prisma/prismaExtractErrMsg`) and return `{ error, details }`.
- Some GET routes accept a JSON `?where=` param, but only through `parseFilter` (`app/api/(utils)/queryFilter.ts`): each route declares an allow-list of fields with a primitive type (`int`/`string`/`boolean`), and anything else (operators, relations, unknown keys) returns 400. To filter on a new field, add it to that route's allow-list; never pass parsed JSON to Prisma directly.
- `StudyGroup` enum (ILKOKUL_2_3 … YETISKIN) segments articles, categories, words and lesson configs.

## rules

- Never edit prisma schema without my permission
