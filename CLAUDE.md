# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Turkish-language speed-reading platform (Next.js 14 App Router, React 18, Tailwind, Prisma + MySQL, NextAuth credentials). UI text, route segments and many identifiers are Turkish (e.g. `ogrenci` = student, `dersler` = lessons, `kurum-giris` = institution login, `sertifika` = certificate). Keep new routes/UI copy in Turkish to match.

## Commands

```bash
npm run dev            # dev server on :3000
npm run build          # prisma generate + next build
npm run lint           # ESLint (next/core-web-vitals, .eslintrc.json) over app, prisma, scripts, types, middleware.ts; next build fails on lint errors
npm run lint:fix       # same, with --fix
# pre-commit hook (husky + lint-staged): ESLint runs on staged JS/TS files and blocks the commit on any error (warnings pass). Installed by `npm install` via the `prepare` script.
npx tsc --noEmit       # type-check (no separate script)
npx prisma generate    # regenerate client after schema.prisma changes
npx prisma db push     # sync schema to DB (prisma/migrations is gitignored)
npx prisma db seed     # runs prisma/seed.ts via tsx (menu items, lessons, exercises, articles, words from prisma/mockData.ts)
```

There is no unit test suite. `npm run test:api` runs `scripts/api-security-test.mjs`, an HTTP check of auth, roles, `where` filters, tenant scoping and password omission against a running server (start `npx next dev -p 3126` first, or pass a base URL). Sessions are re-checked against the database, so it creates throwaway accounts (one per role, in a throwaway kurum, all named `zz-apitest-…`), signs session JWTs for them with `NEXTAUTH_SECRET` (tokens still carry `subscriberId` 999999, a kurum that owns nothing), only sends requests that must be rejected or that are read-only, and deletes the accounts at the end; add a case there when adding an API route or filter field. `.env` needs `DATABASE_URL` (MySQL), `NEXTAUTH_SECRET`, `NEXTAUTH_URL`. Import alias `@/*` maps to the repo root (e.g. `@/prisma/prisma`).

## Architecture

### Route groups (`app/`)

Each group is a separate app with its own layout and its own `(utils)` folder (components, hooks, helpers, constants, providers). Admin and student portals each have **their own copies** of formBuilder, popup, icons, fetchData, useFormHandler etc. — edit the one belonging to the portal you're working in.

Group folder names (in parentheses) are English and never appear in URLs; the segment folders inside them are the Turkish URLs (`(student)/ogrenci` serves `/ogrenci`), so don't rename those.

- `(landing)` — public marketing site, blog, `basvur` (trial registration), `bayilik` (franchise), `kurumsal`.
- `(auth)` — `kurum-giris` (admin/subscriber/teacher login) and `ogrenci-giris` (student login); also hosts the NextAuth route at `app/(auth)/api/auth/[...nextauth]` with config in `authOptions.ts`.
- `(admin)/admin` — management panel used by ADMIN, SUBSCRIBER and TEACHER roles.
- `(student)/ogrenci` — student portal: lessons and exercise categories.
- `(certificate)/sertifika` — certificate view/export.
- `app/api/*` — one `route.ts` per resource with GET/POST/PUT/DELETE handlers calling Prisma directly.
- `app/robots.ts` and `app/sitemap.ts` — the sitemap lists public landing pages by hand (`staticPaths`) plus blog slugs, so add a new landing page there too.

`docs/videolar/` holds Turkish video scripts and AI video-generator prompts for the category intro videos (content only, not used by the app).

### Landing site (`(landing)`)

- `page.tsx` renders `LandingClient`, which (despite its name) is a server component stacking the sections in `(utils)/components/sections/` (hero, fastReading, features, howItWorks, audience, forInstitutions, teachers, safety, faq, CTA). Only the interactive pieces (`Reveal`, `HeroVisual`, `productDemo`, `VideoFacade`) are client components. `VideoFacade` (in the student `components/youtubeEmbed/`, shared by the landing, admin videos page and student category pages) shows a thumbnail with a play button and loads the YouTube iframe only on click.
- Real-world content (contact, partners, teachers, reassurances, FAQs) lives in `(utils)/constants/landingContent.ts`; company details come from `companyInfo` in the student `constants.ts`. Blocks render only when `isFilled` says their data is real, so leave unknown values as `""` and never put placeholders (e.g. `XX`) into `companyInfo`.
- Header nav and footer columns both come from `(utils)/constants/routes.ts` (`routes`, `footerColumns`; the footer reuses the header's children). Default metadata, OpenGraph and JSON-LD are in the landing `layout.tsx`; pages set only `alternates.canonical` or a title.
- Public forms (`basvur`, `bayilik`) go through `LandingForm`, which requires the KVKK checkbox linking to `/kurumsal/kvkk-aydinlatma-metni` (`KVKK_NOTICE_PATH`); `POST /api/registration` refuses public submissions without `kvkkAcknowledged: true`. `Registration.email`/`phone` are unique, so a repeat application updates the existing row (new message appended with date and type, `isProcessed` reset) and the visitor gets the same `{ ok: true }` either way.
- The hero's product showcase (`product.tsx`) uses static screenshots in `public/images/screens/` (1200×750 `.webp`).

### Auth & multi-tenancy

- Roles: `ADMIN`, `SUBSCRIBER` (institution/tenant), `TEACHER`, `STUDENT`. JWT session carries `role`, `id`, `username`, `student`, and `subscriberId` (resolved in `authorize` from the user's Subscriber, Student→Subscriber, or Teacher→subscriber). Session type augmentation lives in `types/next-auth.d.ts`.
- `session.user.student` is only `{ id, studyGroup, introTestTaken }`, and the `jwt` callback re-reads it from the database on every session read, so it is never stale (intro test, study group). It also sets `session.user.blocked` when the student was deactivated, deleted or passed `endDate` after logging in, and for staff when the account was deactivated, deleted or given another role (or a teacher's `Teacher` row was deactivated): `requireAuth` returns 401, and the student layout redirects to `/ogrenci-giris` and the admin layout to `/kurum-giris`.
- Deleting a student or teacher deletes their `User` row (which cascades), never only the `Student`/`Teacher` row, or a login is left behind. A student's attempts, lessons and lesson exercises don't cascade in the schema: delete them with `deleteStudentRecords` (`app/api/(utils)/deleteStudents.ts`). 500 responses go through `prismaErrorResponse` (`app/api/(utils)/errorResponse.ts`), which omits Prisma's text in production. Keep the session small; load anything else with the `(utils)/api` helpers.
- `middleware.ts` redirects unauthenticated users to `/`, keeps everyone except ADMIN/SUBSCRIBER/TEACHER out of `/admin` (the admin `layout.tsx` checks this again server-side), and returns 401 for `/api/*` without a session (except `POST /api/registration`, used by public landing forms; `/api/auth` is excluded from the matcher). `/sertifika` is public so anyone can verify a certificate from its QR code, but it only opens links carrying `sig`, an HMAC of the guessable serial under `CERTIFICATE_SECRET` (falls back to `NEXTAUTH_SECRET`); build links with `certificatePath` / `getStudentCertificatePath` in `app/(certificate)/sertifika/certificateLink.ts`, on the server. The signature is the proof of issue: `verifyStudent` doesn't compare the serial's start month with the student's current `startDate`, so editing it never breaks a printed certificate. The completion date is the latest `LessonExercise.updatedAt`, so nothing may rewrite a finished exercise (`PUT /api/lessonExercises` doesn't); dates are shown in Europe/Istanbul time.
- Every API handler starts with `requireAuth(roles?)` from `app/(auth)/api/auth/apiAuth.ts`. The same file has the ownership/tenant helpers: `sessionStudentId` (students act only on their own records; ignore client-sent student ids), `scopeWhere` / `scopeContentWhere` (merge client `where` with the caller's subscriber; content with `subscriberId: null` is global), `tenantSubscriberId` (non-admins always write their own subscriberId), and `isOwned` (check before update/delete by id).
- Passwords are plain text **on purpose** (admins copy them from the student/teacher edit forms to share with users). Admin pages get them via server-side `dataRequest.ts`; `/api` responses strip them with `omit: OMIT_PASSWORD` (same file).
- Student server components must not `fetch` their own `/api` (no cookie is forwarded, so it returns 401). Use the Prisma helpers in `app/(student)/ogrenci/(utils)/api/` instead.
- Admin per-page permissions: `app/(admin)/admin/(utils)/authHandler/authPermissions.ts` maps role → page key → `view/create/edit/delete`. Server pages call `getAuthHandlerServer("<pageKey>")` and pass the resulting `authData` (`canView`, `canCreate`, …, `userData`) to the client component.
- Tenant scoping is by `subscriberId`: non-ADMIN queries filter by the session's `subscriberId`; ADMIN sees everything.

### Admin page pattern

The admin shell (`navigation/Navigation.tsx`) is a navy `sideBar` (an off-canvas drawer below `lg`; from `lg` pinned, either full width or an icon rail whose state is kept in the `admin-sidebar` cookie that `admin/layout.tsx` reads, so there's no flash), a sticky white `navBar` (credit pill, `profile` menu) and `breadcrumb`, which owns the page `h1`. Layout uses Tailwind breakpoints, not JS screen checks.

`admin/<resource>/page.tsx` (server) → `getAuthHandlerServer` + a fetcher from `(utils)/lib/dataRequest.ts` (Prisma queries, role/subscriber scoped) → `<Resource>Client.tsx` (client) rendering `tableBuilder` (TanStack Table) and `formBuilder`. Form field definitions live in `formBuilder/formFields.ts`; client-side mutations go through `fetchData` to `/api/<resource>`; option loaders are in `formBuilder/formRequest.ts`. Sidebar routes are in `(utils)/constants/routes.tsx`.

`tableBuilder` (used by every admin list page) follows the student design standards below: a white `rounded-xl` card with a toolbar (search, record count, Excel, orange Ekle), a light-blue header row, a ⋮ row-actions menu, and pagination in the footer. Add new cell styles as a column `type`: add it to `ColumnType` in `columnsData.ts` and a renderer to `RENDERERS` in `tableBuilder/cellRenderers.tsx` (e.g. `progress` takes a number 0–100, `studyGroup` renders chips) instead of styling per page. Cells get `onAction` from the table `meta`, so the memoised columns never hold a stale handler. The admin `Popup` has the same look: pick a width with `size` (`sm`/`md`/`lg`/`xl`, default `md`) and add an optional `subtitle`. It is a native `<dialog>` opened with `showModal()`, so it sits in the browser's top layer above the navbar and sidebar: never give it or its callers a z-index. Children mount only while it's open, and `PopupProvider` locks page scrolling while any popup is open. `formBuilder` fields are typed by `formBuilder/types.ts` (`formFields` uses `satisfies`), and the form lays them out on a 2-column grid: set a field's width with `span` (`full` by default, `half` from md up, `halfAlways`), not with classes. A field's optional `section` starts a titled group (see the `student` form in `formFields.ts`). Inputs share `FieldShell` (label, required marker, error, hint) and the classes in `formInputs/styles.ts`, and they are memoised: `handleChange` is stable and values live in a `key → value` map, so keep it that way. The payload conversion and validation are pure functions in `formBuilder/helpers.ts`.

### Student exercises & lessons

- Exercise category pages (`goz-egzersizleri`, `beyin-egzersizleri`, `kelime-egzersizleri`, `metin-egzersizleri`, `okuma-anlama-testleri`) use `[slug]` routes. The four exercise categories' `[slug]/page.tsx` re-export `(utils)/lib/exercisePage/exercisePage.tsx`; change the page there. The slug is the exercise `pathName`, dispatched by the switch in `(utils)/components/exercises/index.tsx` (`RenderExercise`). Adding an exercise = new component + a case there + a `MenuSubItem`/`Exercise` row (seeded from `prisma/mockData.ts`).
- The student sidebar menu comes from the DB (`MenuItem`/`MenuSubItem`, via `(utils)/api/getMenuItems.ts`), not from code constants.
- The course is complete (Dersler certificate link, `/sertifika` check) only when every exercise of every lesson is done: `isCourseComplete` in `app/(certificate)/sertifika/completion.ts`. Locked lessons' exercises open as free exercises and can't be marked done.
- Lessons: each student owns `Lesson` rows containing `LessonExercise` rows (`pathName`, `minDuration`, `isDone`, `config` JSON). `config` is an array of per-`StudyGroup` settings; `getLessonExerciseData` picks the entry matching the student's study group and maps `level` through `speedMap` (`(utils)/constants/constants.ts`). A lesson exercise is opened via `?q=<lessonExerciseId>`.
- Default lessons: the course template is, for each lesson order, the oldest `Lesson` with `studentId: null` (`getDefaultLessonIds` in `app/api/(utils)/defaultLessons.ts`): every seed run adds another 40 such rows, so never select defaults by `studentId: null` alone. New students get a copy of them (`getDefaultLessonTemplate`, only the first lesson unlocked, falling back to `lessonData` when there are none), and staff preview them. ADMIN edits them on the admin Dersler page (`admin/lessons`, Özelleştirme): exercise order, `minDuration` and `config`, never titles or paths, and lessons can't be added or deleted. `LessonExercise` has no order column, so the `updateDefaultLesson` server action rewrites a lesson's exercise rows by position (oldest id first), adding or deleting rows only at the end. Edits reach new students only. Editable config fields and their ranges are in `admin/(utils)/constants/lessonConfig.ts`: add an exercise's settings there.
- Exercise settings UI is driven by `controlPanel/controlBuilder` (`controlFields.ts`).
- Background music: `components/audioPlayer` (mounted in `clientLayout.tsx`) uses the `useAudioPlaylist` hook, which plays the `playlists` tracks in `constants.ts` in a loop and keeps volume, mute and track index in `localStorage` (`ogrenci-music`). It creates the audio element only on the first play. `/music/*` is served with a one-week immutable cache (`next.config.js`), so give a changed track a new file name. Only add recordings whose licence allows commercial use, and note the source next to `playlists`.
- Lesson time is also checked on the server: when a student opens their lesson exercise, `getLessonExerciseData` stores the time in `LessonExercise.updatedAt`, and `PUT /api/lessonExercises` refuses until `minDuration` has passed (and within 24 h of that open). Tests in `constants/exerciseTests.ts` have no minimum time; instead the student must have saved an attempt of that test's variant (`EXERCISE_TEST_VARIANTS`) since opening it, so the client posts the attempt before marking the exercise done. Lesson clients mark exercises done through `useLessonSave` (`components/lessons/lessonSave/`), which tells the student when the save fails and offers a retry. The board stops a running exercise when the tab is hidden.
- Test results (WPM, correct answers, `variant` FASTREADING/COMPREHENSION) are stored as `Attempt` rows via `/api/attempts`; progress pages and `/api/progressSummary` read them.
- Reading tests are scored on the server: the client posts `{ variant, articleId, durationSec, answers }` and `/api/attempts` computes `wpm`/`correct` with `helpers/readingTest.ts` (shared with the client, no browser imports). Students never receive `Article.tests[].answer`: strip it with `withoutAnswers` wherever an article reaches a student (`/api/articles` does this for STUDENT, `getTestArticle` always). Staff can score without saving via `preview: true`. The article dropdown lists titles only; the chosen article loads by id.

### Data layer notes

- Use the singleton client from `prisma/prisma.ts`.
- API routes read bodies with `readJson` and ids with `requireId` / `optionalId` / `parseId` (`app/api/(utils)/request.ts`, also `text`, `bool`, `dateText`, `parseStudyGroups`): never pass a body value to Prisma unchecked, since an object such as `{ "gt": 0 }` becomes a filter. Failed Prisma calls answer with `prismaErrorResponse` (`app/api/(utils)/errorResponse.ts`), which gives the real cause (duplicate 409, still linked 409, missing 404, bad input 400) and adds Prisma's text as `details` only outside production.
- Some GET routes accept a JSON `?where=` param, but only through `parseFilter` (`app/api/(utils)/queryFilter.ts`): each route declares an allow-list of fields with a primitive type (`int`/`string`/`boolean`), and anything else (operators, relations, unknown keys) returns 400. To filter on a new field, add it to that route's allow-list; never pass parsed JSON to Prisma directly.
- `StudyGroup` enum (ILKOKUL_2_3 … YETISKIN) segments articles, categories, words and lesson configs.

### Student portal design standards

The student portal (`(student)`) has been redesigned page by page. New or reworked student pages should follow the same patterns. Paths below are under `app/(student)/ogrenci/(utils)/`.

- **Palette** (`tailwind.config`): navy `brand-primary-200/150/100/50`, orange `brand-secondary-*` for calls to action, light blue `brand-tertiary-100/50/10` for borders, tile and table backgrounds. Headings use `font-oswald` in `text-brand-primary-200`. Use the theme tokens, not raw hex (except chart and gauge colours, see below).
- **Hero**: `rounded-xl bg-gradient-to-br from-brand-primary-200 via-brand-primary-150 to-brand-primary-100` with white text and two blurred decorative circles (`aria-hidden`). Copy the markup from `homeClient.tsx` or the `StartHero` in `readingScoreClient.tsx`.
- **Primary CTA**: orange button-style link (`bg-brand-secondary-300 hover:bg-brand-secondary-200`, white text, `MdPlayCircle` icon). Secondary links such as "Gelişimi gör", "Teste başla" or "Derslere git" use `PillLink` from `components/testResults/resultParts.tsx`.
- **Building blocks** (reuse them; don't restyle them per page):
  - `Card` from `components/card/card.tsx`: a white rounded card with an oswald title and an optional `action`. Pass `chart` to get the fixed 400px height.
  - `EmptyChart` from the same file: the empty state for charts, tables and lists. Always pass an `href` to the test or exercise that fills it.
  - `Widget` from `components/widget/widget.tsx`: a stat tile with an icon, an uppercase label and a value. It shows "—" when the value is null.
  - `ResultSection`, `ResultTable` and `PercentCell` from `components/testResults/resultParts.tsx`: the layout of the result pages (header with a link, 3 stat tiles, then a chart card and a history table, newest first). `percentColor` colours percentages (<50 red, <75 blue, otherwise green).
  - `SpeedGauge` from `components/speedGauge/speedGauge.tsx`: the custom SVG gauge. Use `GAUGE_COLORS` for low/mid/high status colours.
- **Charts**: use `Charts/lineChart.tsx` (an ApexCharts smooth area chart in `companyInfo.chartColor`) for anything over time. Pass a module-level `formatValue` so the options stay memoised. Sort points oldest first, and set `min`/`max` (0–100 for percentages). ApexCharts loads through `next/dynamic` with `ChartSkeleton` as the loading placeholder, so a card is never blank. Don't add bar or pie charts to the student portal.
- **Progress grid**: `components/progressCharts/progressCharts.tsx` (`ProgressCharts`) draws the Hızlı Okuma, Anlama and Seviye line charts and the Ders İlerlemesi card from raw attempts plus `progressSummary.lessons`. The student home uses it, and so does the admin "Eğitim Sonuçları" popup (`admin/(utils)/components/studentResult`) with `readOnly`, which hides links to student pages and uses neutral wording. Change it there, not per page.
- **Data**: server `page.tsx` loads the data with the Prisma helpers in `(utils)/api/` and passes it to a `*Client.tsx` component. Use `getStudentAttempts(userId, variants)` when only attempts are needed, and `getStudentUser` only when the user record is needed too. Shape result data with the builders in `helpers/readingScore.ts` (`buildReadingScoreData`, `buildLevelUpData`) instead of filtering or mapping in the component. Signed-out users are redirected, and pages export `metadata`.
- **Accessibility and markup**: the breadcrumb owns the `h1`, so page sections use `h2`. Decorative icons get `aria-hidden`. Don't nest a button inside a link. Use `focus-visible` rings and `aria-current` on active nav items. Use `sr-only` text where an icon or chart carries the meaning. Don't use the `capitalize` class on Turkish text.
- **Layout**: mobile first. Stat tiles use `grid gap-4 sm:grid-cols-3`, and card pairs use `grid gap-4 lg:grid-cols-2`. Content columns need `min-w-0` so long content can't cause horizontal scrolling.
- When a block moves out of a page so another page can share it, move it unchanged into `components/` and say so in the commit.

## rules

- Never edit prisma schema without my permission
- Ask before every commit and, separately, before every push.

## Git workflow

Release order is feature branch → `develop` → `stage` → `main`. The "Source branch check" workflow (`.github/workflows/source-branch-check.yml`) only lets `develop` into `stage` and `stage` into `main`. The "Release PR" workflow (`.github/workflows/release-pr.yml`, script in `.github/scripts/release-pr.sh`) opens the release PRs itself: after every push to `develop` it opens a `develop` → `stage` PR, and after every push to `stage` a `stage` → `main` PR, or refreshes the description of the one already open (listing the feature PRs it carries). It never merges; it needs the repo setting "Allow GitHub Actions to create and approve pull requests". Never open a PR into `main` by hand.

1. **Branch:** `git checkout develop && git pull origin develop`, then create a `feat/…`, `chore/…` or `fix/…` branch from it.
2. **After the commit and push:** open the feature PR only: `gh pr create --base develop --head <branch>`. Once I merge it, the Release PR workflow opens (or refreshes) the `develop` → `stage` PR, and after the stage merge the `stage` → `main` PR; don't open those by hand. If one doesn't appear, check the workflow run in the Actions tab.
3. **Wait:** don't merge; wait until I say the PRs are merged.
4. **Resync:** `git checkout develop && git pull origin develop`.
