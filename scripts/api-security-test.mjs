// API protection test suite. Run from the repo root:
//   npm run test:api                      (dev server on :3126, see below)
//   node scripts/api-security-test.mjs [baseUrl]   (default http://localhost:3126)
// Start a server first: npx next dev -p 3126
// Every mutating request is one that MUST be rejected, and targets id 999999 /
// empty bodies, so a failed check still cannot touch real data.
//
// Sessions are re-checked against the database on every request (a deleted
// or deactivated account is blocked), so the signed sessions belong to real
// throwaway accounts: one per role, in a throwaway kurum, created here and
// deleted at the end even when checks fail. The tokens still carry
// subscriberId 999999, a kurum that owns nothing, for the isolation checks.
import { randomBytes } from "crypto";
import { readFileSync } from "fs";
import { createRequire } from "module";
const require = createRequire(process.cwd() + "/package.json");
const { encode } = require("next-auth/jwt");
const { PrismaClient } = require("@prisma/client");

const BASE = process.argv[2] ?? "http://localhost:3126";
const secret = readFileSync(".env", "utf8").match(/^NEXTAUTH_SECRET="?([^"\n]*)"?/m)[1];
const FAKE = 999999;

const prisma = new PrismaClient();
const TAG = `zz-apitest-${Date.now().toString(36)}`;
const tempUser = (role, extra = {}, suffix = role.toLowerCase()) =>
  prisma.user.create({
    data: { name: TAG, username: `${TAG}-${suffix}`, password: randomBytes(24).toString("hex"), role, ...extra },
  });
const tmp = {};
async function createTempAccounts() {
  tmp.subscriber = await prisma.subscriber.create({ data: { credit: 0 } });
  tmp.admin = await tempUser("ADMIN");
  tmp.subscriberUser = await tempUser("SUBSCRIBER", { subscriberId: tmp.subscriber.id });
  tmp.teacherUser = await tempUser("TEACHER", {
    Teacher: { create: { subscriberId: tmp.subscriber.id } },
  });
  const teacher = await prisma.teacher.findUnique({ where: { userId: tmp.teacherUser.id } });
  tmp.teacherId = teacher.id;
  // The student's class has no teacher: the teacher shares the student's
  // kurum but doesn't teach them.
  tmp.class = await prisma.class.create({
    data: { name: TAG, subscriberId: tmp.subscriber.id },
  });
  tmp.studentUser = await tempUser("STUDENT", {
    Student: { create: { classId: tmp.class.id, subscriberId: tmp.subscriber.id } },
  });
  tmp.student = await prisma.student.findUnique({ where: { userId: tmp.studentUser.id } });
  tmp.inactiveAdmin = await tempUser("ADMIN", { active: false }, "inactive-admin");
}
async function deleteTempAccounts() {
  const users = await prisma.user.findMany({ where: { name: TAG }, select: { id: true } });
  const userIds = users.map((u) => u.id);
  if (tmp.student) {
    await prisma.attempt.deleteMany({ where: { studentId: tmp.student.id } });
    await prisma.lessonExercise.deleteMany({ where: { lesson: { studentId: tmp.student.id } } });
    await prisma.lesson.deleteMany({ where: { studentId: tmp.student.id } });
  }
  await prisma.user.deleteMany({ where: { id: { in: userIds } } });
  if (tmp.class) await prisma.class.deleteMany({ where: { id: tmp.class.id } });
  if (tmp.subscriber) await prisma.subscriber.deleteMany({ where: { id: tmp.subscriber.id } });
}

try {
  await createTempAccounts();
} catch (e) {
  console.error("Could not create the temporary test accounts:", e);
  await deleteTempAccounts().catch(() => {});
  await prisma.$disconnect();
  process.exit(1);
}

const mint = (user, role, subscriberId = null) =>
  encode({
    secret,
    token: {
      id: String(user.id), role, name: "t", username: user.username,
      student: role === "STUDENT" ? { id: tmp.student.id, studyGroup: tmp.student.studyGroup, introTestTaken: 0 } : null,
      subscriberId,
    },
  });

const T = {
  NONE: null,
  ADMIN: await mint(tmp.admin, "ADMIN"),
  SUBSCRIBER: await mint(tmp.subscriberUser, "SUBSCRIBER", FAKE),
  TEACHER: await mint(tmp.teacherUser, "TEACHER", FAKE),
  STUDENT: await mint(tmp.studentUser, "STUDENT", FAKE),
  // Teacher whose Teacher row has no subscriber: authorize() leaves
  // subscriberId undefined, so the key is missing from the token.
  TEACHER_NOSUB: await encode({
    secret,
    token: { id: String(tmp.teacherUser.id), role: "TEACHER", name: "t", username: tmp.teacherUser.username, student: null },
  }),
};
// Same accounts, but scoped to the throwaway kurum (which holds the student).
T.SUBSCRIBER_OWN = await mint(tmp.subscriberUser, "SUBSCRIBER", tmp.subscriber.id);
T.TEACHER_OWN = await mint(tmp.teacherUser, "TEACHER", tmp.subscriber.id);
// A deleted account (no such user) and a deactivated one.
T.DELETED = await encode({ secret, token: { id: String(FAKE), role: "ADMIN", name: "t", username: "zz-deleted", student: null } });
T.INACTIVE = await mint(tmp.inactiveAdmin, "ADMIN");
const ownUserId = { SUBSCRIBER: tmp.subscriberUser.id, TEACHER: tmp.teacherUser.id };

async function call(role, method, path, body) {
  const headers = { "content-type": "application/json" };
  if (T[role]) headers.cookie = `next-auth.session-token=${T[role]}`;
  const res = await fetch(BASE + path, {
    method, headers, redirect: "manual",
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let json; try { json = JSON.parse(text); } catch { json = undefined; }
  return { status: res.status, text, json };
}

const results = [];
const section = (name) => results.push({ section: name });
async function expect(label, role, method, path, check, body) {
  const r = await call(role, method, path, body);
  const want = typeof check === "number" ? [check] : Array.isArray(check) ? check : null;
  let ok, why = "";
  if (want) { ok = want.includes(r.status); why = `got ${r.status}, want ${want.join("/")}`; }
  else { const out = check(r); ok = out === true; why = out === true ? `${r.status}` : String(out); }
  results.push({ ok, label: `[${role}] ${method} ${path} — ${label}`, why });
}
const q = (o) => encodeURIComponent(JSON.stringify(o));
const asList = (j) => (Array.isArray(j) ? j : Array.isArray(j?.data) ? j.data : null);

try {
// ---------------------------------------------------------------- 1. no session
section("1. No session → 401 on every endpoint");
const endpoints = [
  ["GET", "/api/articles"], ["POST", "/api/articles"], ["DELETE", "/api/articles"],
  ["POST", "/api/attempts"],
  ["GET", "/api/category"], ["POST", "/api/category"], ["DELETE", "/api/category"],
  ["GET", "/api/classes"], ["POST", "/api/classes"], ["DELETE", "/api/classes"],
  ["GET", "/api/datatransfers"], ["POST", "/api/datatransfers"],
  ["PUT", "/api/lessonExercises"],
  ["GET", "/api/progressSummary"],
  ["GET", "/api/registration"], ["DELETE", "/api/registration"],
  ["GET", "/api/students"], ["PUT", "/api/students"], ["POST", "/api/students"], ["DELETE", "/api/students"],
  ["GET", "/api/subscribers"],
  ["GET", "/api/teachers"], ["POST", "/api/teachers"], ["DELETE", "/api/teachers"],
  ["GET", "/api/users"], ["POST", "/api/users"], ["DELETE", "/api/users"],
  ["GET", "/api/words"], ["POST", "/api/words"], ["DELETE", "/api/words"],
];
for (const [m, p] of endpoints) {
  await expect("unauthenticated", "NONE", m, p, 401, m === "GET" ? undefined : { id: FAKE });
}
await expect("login filter without session", "NONE", "GET", `/api/users?where=${q({ username: "admin" })}`, 401);
await expect("public form: empty body is validated, not 401", "NONE", "POST", "/api/registration", 400, {});
await expect("public form cannot update an existing registration", "NONE", "POST", "/api/registration",
  [401, 403], { id: FAKE, name: "x", email: "x@x.x" });
// Invalid public submissions are rejected before anything is written.
for (const [why, body] of [
  ["bad email", { name: "x", email: "not-an-email" }],
  ["unknown type", { name: "x", email: "x@x.x", type: "ADMIN" }],
  ["unknown study group", { name: "x", email: "x@x.x", studyGroup: "HACK" }],
  ["oversized message", { name: "x", email: "x@x.x", message: "a".repeat(2001) }],
  ["non-string name", { name: { contains: "a" }, email: "x@x.x" }],
  ["valid form without the KVKK confirmation", { name: "x", email: "x@x.x", type: "TRIAL_CLASS" }],
  ["KVKK confirmation that isn't true", { name: "x", email: "x@x.x", kvkkAcknowledged: "yes" }],
]) {
  await expect(`public form: ${why} → 400`, "NONE", "POST", "/api/registration", 400, body);
}

// ---------------------------------------------------------------- 2. roles
section("2. Role checks → 403");
const studentDenied = [
  ["GET", "/api/students"], ["GET", "/api/classes"], ["GET", "/api/teachers"],
  ["GET", "/api/subscribers"],
  ["GET", "/api/datatransfers"], ["GET", "/api/registration"],
  ["POST", "/api/students"], ["DELETE", "/api/students"], ["POST", "/api/teachers"],
  ["DELETE", "/api/teachers"], ["POST", "/api/classes"], ["DELETE", "/api/classes"],
  ["POST", "/api/users"], ["DELETE", "/api/users"], ["POST", "/api/words"], ["DELETE", "/api/words"],
  ["POST", "/api/articles"], ["DELETE", "/api/articles"], ["POST", "/api/category"],
  ["DELETE", "/api/category"],
  ["POST", "/api/datatransfers"], ["DELETE", "/api/registration"],
];
for (const [m, p] of studentDenied) await expect("student denied", "STUDENT", m, p, 403, m === "GET" ? undefined : { id: FAKE });

for (const role of ["SUBSCRIBER", "TEACHER"]) {
  for (const [m, p] of [["GET", "/api/datatransfers"], ["POST", "/api/datatransfers"],
    ["GET", "/api/registration"], ["DELETE", "/api/registration"], ["POST", "/api/users"], ["DELETE", "/api/users"]]) {
    await expect("admin-only", role, m, p, 403, m === "GET" ? undefined : { id: FAKE });
  }
  await expect("staff cannot submit a test attempt", role, "POST", "/api/attempts", 403, { wpm: 1 });
  await expect("staff cannot mark lesson exercises done", role, "PUT", "/api/lessonExercises", 403, { id: FAKE });
}
await expect("student cannot mark a lesson exercise they don't own done", "STUDENT", "PUT", "/api/lessonExercises", 403, { id: FAKE, lessonId: FAKE });
await expect("teacher cannot manage teachers", "TEACHER", "POST", "/api/teachers", 403, {});
await expect("teacher cannot delete teachers", "TEACHER", "DELETE", "/api/teachers", 403, { id: FAKE });

section("2b. Blocked accounts and narrower scopes");
for (const role of ["DELETED", "INACTIVE"]) {
  await expect("account no longer usable → 401", role, "GET", "/api/classes", 401);
  await expect("account no longer usable → no panel", role, "GET", "/admin/classes",
    (r) => (r.status >= 300 && r.status < 400) || /NEXT_REDIRECT;[a-z]+;\/kurum-giris;/.test(r.text) || `status ${r.status}`);
}
// Rejected before anything is written.
await expect("users route only creates ADMIN/SUBSCRIBER", "ADMIN", "POST", "/api/users", 400,
  { name: "x", username: `${TAG}-nope`, password: "x", role: "STUDENT" });
await expect("users route: editing a missing id is not a create", "ADMIN", "POST", "/api/users", 404,
  { id: FAKE, name: "x", username: `${TAG}-nope`, password: "x", role: "ADMIN" });
await expect("kurum sees its own student's progress", "SUBSCRIBER_OWN", "GET", `/api/progressSummary?studentId=${tmp.student.id}`, 200);
await expect("teacher can't read progress outside their classes", "TEACHER_OWN", "GET", `/api/progressSummary?studentId=${tmp.student.id}`, 403);
await expect("teacher can't delete a student outside their classes", "TEACHER_OWN", "DELETE", "/api/students", 403, { id: tmp.student.id });

section("2c. Request bodies and ids are type-checked");
// Each probe is harmless even if the check regressed: an object id on
// article delete can only make Prisma throw (delete needs a unique id).
{
  const res = await fetch(BASE + "/api/words", {
    method: "DELETE",
    headers: { "content-type": "application/json", cookie: `next-auth.session-token=${T.ADMIN}` },
    body: "{not json",
  });
  results.push({ ok: res.status === 400, label: "[ADMIN] DELETE /api/words — malformed JSON → 400", why: `got ${res.status}` });
}
await expect("object id is not a Prisma filter", "ADMIN", "DELETE", "/api/articles", 400, { id: { gt: 0 } });
await expect("text id rejected", "ADMIN", "DELETE", "/api/category", 400, { id: "abc" });
await expect("array body rejected", "ADMIN", "DELETE", "/api/classes", 400, [1, 2]);
await expect("non-numeric ?id → 400, not 500", "ADMIN", "GET", "/api/articles?id=abc", 400);
await expect("username filter can't search other kurums' users", "SUBSCRIBER_OWN", "POST", "/api/students",
  (r) => (r.status === 400 && !JSON.stringify(r.json ?? {}).includes("fields")) || `status ${r.status} ${r.text.slice(0, 80)}`,
  { name: "x", username: { startsWith: "a" }, tcId: "1", password: "x", startDate: "2026-01-01", endDate: "2026-12-31",
    studyGroup: "GENEL", classId: tmp.class.id, gender: "MALE" });

section("2d. Removed endpoints stay removed");
// Unused routes were deleted; GET was removed where only POST/PUT is used.
for (const p of ["/api/exercises", "/api/lessonExerciseConfig", "/api/dashboard", "/api/lessons"]) {
  await expect("route removed → 404", "ADMIN", "GET", p, 404);
}
for (const p of ["/api/attempts", "/api/lessonExercises"]) {
  await expect("GET removed → 405", "ADMIN", "GET", p, 405);
}

// ---------------------------------------------------------------- 3. where filters
section("3. Malicious ?where= filters → 400");
const bad = [
  ["users", { password: { startsWith: "a" } }], ["users", { password: "x" }],
  ["users", { username: { contains: "a" } }], ["users", { Student: { isNot: null } }],
  ["users", { username: "a", email: "b" }], ["users", { OR: [{ username: "a" }] }],
  ["users", { username: "" }], ["users", { username: null }], ["users", { role: "ADMIN" }],
  ["subscribers", { id: { gt: 0 } }], ["subscribers", { users: { some: { password: "x" } } }],
  ["subscribers", { id: "1 OR 1=1" }], ["subscribers", { id: 1.5 }],
  ["teachers", { subscriberId: { in: [1, 2] } }], ["teachers", { user: { password: "x" } }],
  ["teachers", { subscriberId: [1] }],
  ["classes?subscriber=true", { subscriberId: { not: 0 } }], ["classes?subscriber=true", { teacherId: 1 }],
  ["words", { lpw: { gt: 1 } }], ["words", { word: { contains: "a" } }], ["words", { subscriberId: 1 }],
  ["articles?random=true", { studyGroups: { some: {} } }], ["articles?random=true", { hasQuestion: "yes" }],
  ["articles?random=true", { subscriberId: 1 }],
  ["students", { userId: 1 }], ["students", { user: { password: "x" } }],
  ["category", { subscriberId: 1 }],
];
for (const [route, w] of bad) {
  const sep = route.includes("?") ? "&" : "?";
  await expect(JSON.stringify(w), "ADMIN", "GET", `/api/${route}${sep}where=${q(w)}`, 400);
}
for (const raw of ["not-json", "[1,2]", "123", "null", '"str"', '{"__proto__":{"x":1}}']) {
  await expect(`raw ${raw}`, "ADMIN", "GET", `/api/teachers?where=${encodeURIComponent(raw)}`, 400);
}
await expect("student session: password probe on words", "STUDENT", "GET", `/api/words?where=${q({ password: "x" })}`, 400);

section("4. Valid ?where= filters still work");
await expect("login lookup by username", "ADMIN", "GET", `/api/users?where=${q({ username: "zz-nope" })}`, [200, 404]);
await expect("login lookup by email", "ADMIN", "GET", `/api/users?where=${q({ email: "zz@nope" })}`, [200, 404]);
await expect("login lookup by tcId", "ADMIN", "GET", `/api/users?where=${q({ tcId: "0" })}`, [200, 404]);
await expect("navbar credit lookup", "ADMIN", "GET", `/api/subscribers?where=${q({ id: 1 })}`, 200);
await expect("teacher options, string id coerced", "ADMIN", "GET", `/api/teachers?where=${q({ subscriberId: "1" })}`, 200);
await expect("class options", "ADMIN", "GET", `/api/classes?subscriber=true&where=${q({ subscriberId: 1 })}`, 200);
await expect("word list by letter count", "STUDENT", "GET", `/api/words?onlywords=true&limit=20&where=${q({ lpw: 4, wpc: 1 })}`, 200);
await expect("articles random", "ADMIN", "GET", `/api/articles?random=true&where=${q({ hasQuestion: true })}`, [200, 404]);
await expect("empty object ignored", "ADMIN", "GET", `/api/students?where=${q({})}`, 200);
await expect("word limit capped at 100", "ADMIN", "GET", `/api/words?onlywords=true&limit=100000&where=${q({ wpc: 1 })}`,
  (r) => (r.status === 200 && Array.isArray(r.json) && r.json.length <= 100) || `status ${r.status}, length ${r.json?.length}`);

// ---------------------------------------------------------------- 5. tenant isolation
section("5. Tenant isolation (subscriber 999999 owns nothing)");
for (const role of ["SUBSCRIBER", "TEACHER"]) {
  for (const p of ["/api/students", "/api/classes", "/api/teachers", "/api/subscribers", "/api/users"]) {
    // /api/users also returns the caller's own account.
    const others = (j) => asList(j)?.filter((u) => !(p === "/api/users" && u.id === ownUserId[role]));
    await expect("sees no other tenant's rows", role, "GET", p,
      (r) => (r.status === 200 && others(r.json)?.length === 0) || `status ${r.status}, ${others(r.json)?.length ?? "?"} rows`);
  }
  await expect("where cannot widen scope (teachers)", role, "GET", `/api/teachers?where=${q({ subscriberId: 1 })}`,
    (r) => (r.status === 200 && asList(r.json)?.length === 0) || `${asList(r.json)?.length} rows leaked`);
  await expect("where cannot widen scope (classes)", role, "GET", `/api/classes?subscriber=true&where=${q({ subscriberId: 1 })}`,
    (r) => (r.status === 200 && asList(r.json)?.length === 0) || `${asList(r.json)?.length} rows leaked`);
  await expect("where cannot read another subscriber", role, "GET", `/api/subscribers?where=${q({ id: 1 })}`,
    (r) => (r.status === 200 && r.json === null) || `got ${r.text.slice(0, 80)}`);
  await expect("login lookup cannot find other tenant's users", role, "GET", `/api/users?where=${q({ username: "admin" })}`, 404);
  for (const p of ["/api/words", "/api/articles", "/api/category"]) {
    await expect("only global or own content", role, "GET", p, (r) => {
      const l = asList(r.json);
      if (r.status !== 200 || !l) return `status ${r.status}`;
      const foreign = l.filter((x) => x.subscriberId != null && x.subscriberId !== FAKE);
      return foreign.length === 0 || `${foreign.length} foreign rows`;
    });
  }
}

// Cross-tenant reads against REAL student ids (read-only requests).
const adminStudents = asList((await call("ADMIN", "GET", "/api/students")).json) ?? [];
const realIds = adminStudents.filter((s) => s.id !== tmp.student.id).slice(0, 3).map((s) => s.id).filter(Boolean);
for (const id of realIds) {
  await expect(`other tenant's student ${id} progress`, "SUBSCRIBER", "GET", `/api/progressSummary?studentId=${id}`, 403);
  await expect(`other tenant's student ${id} attempts`, "TEACHER", "GET", `/api/progressSummary?studentId=${id}&attempts=true`, 403);
}
if (!realIds.length) results.push({ ok: true, label: "(no real students in DB — cross-tenant id checks skipped)", why: "skip" });

for (const [p, b] of [["/api/students", { id: FAKE }], ["/api/teachers", { id: FAKE }], ["/api/classes", { id: FAKE }],
  ["/api/words", { id: FAKE }], ["/api/articles", { id: FAKE }], ["/api/category", { id: FAKE }]]) {
  await expect("delete of unowned id", "SUBSCRIBER", "DELETE", p, [403, 404], b);
}

// A taken username must not be revealed before the ownership checks: a
// SUBSCRIBER of another kurum gets 403, not the 409 "already taken".
const someUser = asList((await call("ADMIN", "GET", "/api/users")).json)?.find((u) => u.name !== TAG);
if (someUser?.username) {
  await expect("duplicate username from another kurum → 403, no hint", "SUBSCRIBER", "POST", "/api/students",
    (r) => (r.status === 403 && !JSON.stringify(r.json ?? {}).includes("fields")) || `status ${r.status}`,
    { username: someUser.username, tcId: "1", password: "x", startDate: "2026-01-01", endDate: "2026-12-31",
      studyGroup: "GENEL", classId: FAKE, gender: "MALE", subscriberId: FAKE });
  await expect("duplicate teacher username from TEACHER role → 403", "TEACHER", "POST", "/api/teachers", 403,
    { name: "x", username: someUser.username, password: "x", subscriberId: FAKE });
}

// ---------------------------------------------------------------- 6. students act only on themselves
section("6. Students limited to their own records");
const onlySelf = (r) => (r.status === 200 && r.json?.id === tmp.studentUser.id) || `status ${r.status}, user ${r.json?.id}`;
await expect("users: ignores where, returns only self", "STUDENT", "GET", `/api/users?where=${q({ username: "admin" })}`, onlySelf);
await expect("users: ignores ?username", "STUDENT", "GET", `/api/users?username=admin`, onlySelf);
if (realIds[0]) {
  await expect("progressSummary ignores ?studentId", "STUDENT", "GET", `/api/progressSummary?studentId=${realIds[0]}`,
    (r) => r.status !== 200 || !JSON.stringify(r.json).includes(`"studentId":${realIds[0]}`) || "leaked other student");
  await expect("progressSummary: students never get ?attempts", "STUDENT", "GET", `/api/progressSummary?studentId=${realIds[0]}&attempts=true`,
    (r) => r.status !== 200 || !("attempts" in (r.json ?? {})) || "returned attempts to a student");
}
await expect("body id ignored: updates own record only", "STUDENT", "PUT", "/api/students",
  (r) => (r.status === 200 && r.json?.id === tmp.student.id) || `status ${r.status}, student ${r.json?.id}`,
  { id: FAKE + 1, termsAgreed: true });

// ---------------------------------------------------------------- 7. password leaks
section("7. No passwords in API responses");
for (const p of ["/api/users", "/api/students", "/api/teachers", "/api/subscribers", "/api/classes", "/api/registration",
  `/api/users?where=${q({ username: "admin" })}`]) {
  await expect("no password key", "ADMIN", "GET", p,
    (r) => (r.status < 500 && !/"password"\s*:/.test(r.text)) || `status ${r.status}, password key present=${/"password"\s*:/.test(r.text)}`);
}

// ---------------------------------------------------------------- 8. admin pages
// Server pages serialise their data into the HTML, so a page a role may not
// view must redirect before loading anything. With admin/loading.tsx the page
// streams, so the redirect can also arrive inside a 200 (NEXT_REDIRECT).
section("8. Admin pages don't leak data");
const PASSWORD_IN_PAGE = /password\\?"\s*:/;
const redirected = (r) =>
  (r.status >= 300 && r.status < 400) ||
  (r.status === 200 && /NEXT_REDIRECT;[a-z]+;\/admin\/classes;/.test(r.text));
for (const role of ["SUBSCRIBER", "TEACHER"]) {
  await expect("registrations page redirects without view permission", role, "GET", "/admin/registration",
    (r) => (redirected(r) && !/isProcessed\\?"\s*:/.test(r.text)) || `status ${r.status}, registration rows present=${/isProcessed\\?"\s*:/.test(r.text)}`);
}
// Default lessons are ADMIN only; their edits go through the
// updateDefaultLesson server action, which checks requireAuth(["ADMIN"]).
for (const role of ["SUBSCRIBER", "TEACHER"]) {
  await expect("lessons page redirects without view permission", role, "GET", "/admin/lessons",
    (r) => (redirected(r) && !/minDuration\\?"\s*:/.test(r.text)) || `status ${r.status}, lesson rows present=${/minDuration\\?"\s*:/.test(r.text)}`);
}
await expect("billing without a subscriber shows no students", "TEACHER_NOSUB", "GET", "/admin/billing",
  (r) => (r.status === 200 && !PASSWORD_IN_PAGE.test(r.text)) || `status ${r.status}, password key present=${PASSWORD_IN_PAGE.test(r.text)}`);
for (const role of ["SUBSCRIBER", "TEACHER"]) {
  await expect("billing page carries no passwords", role, "GET", "/admin/billing",
    (r) => (r.status === 200 && !PASSWORD_IN_PAGE.test(r.text)) || `status ${r.status}, password key present=${PASSWORD_IN_PAGE.test(r.text)}`);
}

// ---------------------------------------------------------------- 9. login
// Wrong guesses for a made-up (valid-format) username: 5 are allowed, then
// the account is locked. Nothing is written; the lock lives in server memory.
section("9. Login guessing limit");
{
  const csrfRes = await fetch(BASE + "/api/auth/csrf");
  const { csrfToken } = await csrfRes.json();
  const cookie = csrfRes.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
  const name = `zzlock${Date.now() % 1e9}`;
  const errors = [];
  for (let i = 1; i <= 6; i++) {
    const res = await fetch(BASE + "/api/auth/callback/credentials", {
      method: "POST", redirect: "manual",
      headers: { "content-type": "application/x-www-form-urlencoded", cookie },
      body: new URLSearchParams({ csrfToken, name, password: `wrong-${i}`, json: "true" }),
    });
    const loc = res.headers.get("location") ?? (await res.json().catch(() => ({}))).url ?? "";
    errors.push(new URL(loc, BASE).searchParams.get("error"));
  }
  const ok = errors.slice(0, 5).every((e) => e === "CredentialsSignin") && errors[5] === "TOO_MANY_ATTEMPTS";
  results.push({ ok, label: "[NONE] POST /api/auth/callback/credentials — 6th wrong guess is locked", why: errors.join(",") });
}

// ---------------------------------------------------------------- 10. certificates
// /sertifika is public (QR verification), so the serial alone, which is
// guessable (HB-<yyyymm>-<student id>), must never open a certificate: the
// link also needs `sig`, an HMAC of the serial under the server secret.
section("10. Certificate links need a valid signature");
{
  const { createHmac } = await import("crypto");
  const env = readFileSync(".env", "utf8");
  const certSecret = env.match(/^CERTIFICATE_SECRET="?([^"\n]*)"?/m)?.[1] || secret;
  const sign = (serial) =>
    createHmac("sha256", certSecret).update("sertifika:v1:" + serial).digest().subarray(0, 16).toString("base64url");
  const serial = `HB-202001-${FAKE}`;
  const notFound = (r) =>
    (r.status === 200 && r.text.includes("Sertifika Bulunamadı") && !r.text.includes("Doğrulanmış sertifika")) ||
    `status ${r.status}, not-found page=${r.text.includes("Sertifika Bulunamadı")}`;
  await expect("serial without sig shows not found (and is public, no redirect)", "NONE", "GET",
    `/sertifika?serial=${serial}`, notFound);
  await expect("forged sig shows not found", "NONE", "GET",
    `/sertifika?serial=${serial}&sig=AAAAAAAAAAAAAAAAAAAAAA`, notFound);
  await expect("sig for another serial shows not found", "NONE", "GET",
    `/sertifika?serial=${serial}&sig=${sign("HB-202001-000001")}`, notFound);
  await expect("signed link to a student that doesn't exist shows not found", "NONE", "GET",
    `/sertifika?serial=${serial}&sig=${sign(serial)}`, notFound);
}

// ---------------------------------------------------------------- 11. reading tests
// Only requests that must be rejected, plus reads: no attempt is saved.
section("11. Reading tests are scored on the server");
await expect("client-sent score without a variant", "STUDENT", "POST", "/api/attempts", 400, { wpm: 1900, correct: 100 });
await expect("unknown variant", "STUDENT", "POST", "/api/attempts", 400, { variant: "BOGUS", wpm: 1 });
await expect("reading test without an article", "STUDENT", "POST", "/api/attempts", 400, { variant: "FASTREADING", durationSec: 60, wpm: 1900 });
await expect("comprehension test on a missing article", "STUDENT", "POST", "/api/attempts", 400, { variant: "UNDERSTANDING", articleId: FAKE, durationSec: 60, answers: {} });
await expect("reading time out of range", "STUDENT", "POST", "/api/attempts", 400, { variant: "FASTREADING", articleId: FAKE, durationSec: 0 });
await expect("seviye yükselt: wpm out of range", "STUDENT", "POST", "/api/attempts", 400, { variant: "FASTVISION", wpm: 99999, wpf: 1, correct: 50, durationSec: 500 });
await expect("seviye yükselt: score over 100", "STUDENT", "POST", "/api/attempts", 400, { variant: "FASTVISION", wpm: 10, wpf: 1, correct: 500, durationSec: 500 });
await expect("staff preview is scored, not saved (missing article)", "ADMIN", "POST", "/api/attempts", 400, { preview: true, variant: "FASTREADING", articleId: FAKE, durationSec: 60 });

const studentCategories = asList((await call("STUDENT", "GET", "/api/category")).json) ?? [];
const categoryId = studentCategories[0]?.id;
if (categoryId) {
  await expect("article dropdown lists titles only", "STUDENT", "GET", `/api/articles?categoryId=${categoryId}`,
    (r) => r.status === 200 && Array.isArray(r.json)
      ? (r.json.every((a) => Object.keys(a).every((k) => k === "id" || k === "title")) || "extra fields in the list")
      : `got ${r.status}`);
}
const withQuestions = (asList((await call("ADMIN", "GET", `/api/articles?where=${q({ hasQuestion: true })}`)).json) ?? [])
  .find((a) => a.subscriberId === null && Array.isArray(a.tests) && a.tests.length);
if (withQuestions) {
  await expect("article by id has no answers", "STUDENT", "GET", `/api/articles?id=${withQuestions.id}`,
    (r) => r.status !== 200 ? `got ${r.status}` : !/"answer"/.test(r.text) || "answers sent to a student");
  await expect("random test article has no answers", "STUDENT", "GET", `/api/articles?random=true&where=${q({ hasQuestion: true })}`,
    (r) => r.status !== 200 ? `got ${r.status}` : !/"answer"/.test(r.text) || "answers sent to a student");
  await expect("staff still get answers (article editor)", "ADMIN", "GET", `/api/articles?id=${withQuestions.id}`,
    (r) => r.status === 200 && /"answer"/.test(r.text) || "answers missing for staff");
} else {
  results.push({ ok: true, label: "(no global article with questions — answer checks skipped)", why: "skip" });
}

// ---------------------------------------------------------------- 12. exercises
// Read-only.
section("12. Exercise word lists");
const wordsPath = `/api/words?onlywords=true&limit=20&where=${q({ wpc: 1 })}`;
const wordSamples = [];
for (let i = 0; i < 3; i++) wordSamples.push((await call("STUDENT", "GET", wordsPath)).json);
await expect("word list is plain strings, at most 20", "STUDENT", "GET", wordsPath,
  (r) => r.status === 200 && Array.isArray(r.json) && r.json.length <= 20 && r.json.every((w) => typeof w === "string") || `got ${r.status}`);
if (wordSamples.every((s) => Array.isArray(s) && s.length === 20)) {
  const keys = wordSamples.map((s) => [...s].sort().join("|"));
  results.push({
    ok: new Set(keys).size > 1,
    label: "[STUDENT] GET /api/words — limited list is a random sample, not the same 20 words",
    why: new Set(keys).size > 1 ? "samples differ" : "3 calls returned the same 20 words",
  });
} else {
  results.push({ ok: true, label: "(fewer than 20 words for this group — sampling check skipped)", why: "skip" });
}

} finally {
  try {
    await deleteTempAccounts();
  } catch (e) {
    console.error(`Could not delete the temporary test accounts (name "${TAG}"):`, e);
  }
  await prisma.$disconnect();
}

// ---------------------------------------------------------------- report
let pass = 0, fail = 0;
for (const r of results) {
  if (r.section) { console.log(`\n${r.section}`); continue; }
  r.ok ? pass++ : fail++;
  if (!r.ok) console.log(`  FAIL ${r.label}  (${r.why})`);
}
const bySection = {};
let cur;
for (const r of results) { if (r.section) { cur = r.section; bySection[cur] = [0, 0]; } else bySection[cur][r.ok ? 0 : 1]++; }
console.log("\nSummary:");
for (const [s, [p, f]] of Object.entries(bySection)) console.log(`  ${s}: ${p} passed, ${f} failed`);
console.log(`TOTAL: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
