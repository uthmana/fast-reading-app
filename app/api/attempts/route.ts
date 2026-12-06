import prisma from "@/prisma/prisma";
import { NextRequest, NextResponse } from "next/server";
import type { TestType } from "@prisma/client";
import { prismaErrorResponse } from "@/app/api/(utils)/errorResponse";
import {
  STAFF,
  forbidden,
  isAdmin,
  isStudent,
  requireAuth,
  scopeContentWhere,
  sessionStudentId,
  sessionTeacherId,
  type AuthUser,
} from "@/app/(auth)/api/auth/apiAuth";
import { parseId } from "../(utils)/request";
import {
  MAXIMUM_READING_SPEED,
  calculateQuizScore,
  calculateReadingSpeed,
  countWords,
  type ArticleQuestion,
} from "@/app/(ogrenci)/ogrenci/(utils)/helpers/readingTest";

export async function GET(req: NextRequest) {
  const auth = await requireAuth([...STAFF, "STUDENT"]);
  if (auth.error) return auth.error;
  const { user } = auth;

  // Students only see their own attempts; staff only their subscriber's.
  let scope: Record<string, any> = {};
  if (isStudent(user)) {
    const studentId = sessionStudentId(user);
    if (!studentId) return forbidden();
    scope = { studentId };
  } else if (!isAdmin(user)) {
    // Teachers: only students in classes assigned to them.
    const myTeacherId = await sessionTeacherId(user);
    scope = {
      student: {
        subscriberId: user.subscriberId ?? -1,
        ...(myTeacherId !== undefined ? { class: { teacherId: myTeacherId } } : {}),
      },
    };
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (id) {
      const attemptId = parseId(id);
      if (!attemptId) {
        return NextResponse.json(
          { error: "Geçersiz kayıt numarası." },
          { status: 400 },
        );
      }
      const attempt = await prisma.attempt.findFirst({
        where: { id: attemptId, ...scope },
      });

      if (!attempt) {
        return NextResponse.json(
          { error: "Sonuç bulunamadı." },
          { status: 404 },
        );
      }

      return NextResponse.json(attempt, { status: 200 });
    }

    const attempts = await prisma.attempt.findMany({ where: scope });
    return NextResponse.json(attempts, { status: 200 });
  } catch (e) {
    console.error("Prisma Error:", e);
    return prismaErrorResponse(e);
  }
}

// Longest reading time we accept for one test (seconds).
const MAX_DURATION_SEC = 3 * 60 * 60;

const isIntIn = (v: unknown, min: number, max: number): v is number =>
  Number.isInteger(v) && (v as number) >= min && (v as number) <= max;

const bad = (error: string) => NextResponse.json({ error }, { status: 400 });

type Score = {
  variant: TestType;
  wpm: number;
  correct: number;
  wpf?: number;
  durationSec: number;
  totalQuiz?: number;
};

/**
 * Reading tests (FASTREADING, UNDERSTANDING) are scored here from the article
 * and the student's answers: the client never sees the answers, and can't
 * send its own wpm or score. FASTVISION (seviye yükselt) has no article, so
 * its values are only range-checked.
 */
async function scoreAttempt(
  user: AuthUser,
  body: Record<string, unknown>,
): Promise<Score | NextResponse> {
  const { variant, durationSec } = body;

  if (variant === "FASTVISION") {
    const { wpm, wpf, correct } = body;
    if (
      typeof wpm !== "number" ||
      !Number.isFinite(wpm) ||
      wpm < 0 ||
      wpm > MAXIMUM_READING_SPEED ||
      !isIntIn(wpf, 1, 10) ||
      !isIntIn(correct, 0, 100) ||
      !isIntIn(durationSec, 1, MAX_DURATION_SEC)
    ) {
      return bad("Invalid attempt values");
    }
    return { variant, wpm, wpf, correct, durationSec };
  }

  if (variant !== "FASTREADING" && variant !== "UNDERSTANDING") {
    return bad("Invalid variant");
  }
  const articleId = Number(body.articleId);
  if (!Number.isInteger(articleId) || articleId <= 0) {
    return bad("Missing articleId");
  }
  if (!isIntIn(durationSec, 1, MAX_DURATION_SEC)) {
    return bad("Invalid durationSec");
  }
  const answers = body.answers ?? {};
  if (typeof answers !== "object" || Array.isArray(answers)) {
    return bad("Invalid answers");
  }

  const article = await prisma.article.findFirst({
    where: scopeContentWhere(user, { id: articleId }),
    select: { description: true, tests: true },
  });
  if (!article) return bad("Article not found");

  const wpm = calculateReadingSpeed(countWords(article.description), durationSec);
  if (wpm > MAXIMUM_READING_SPEED) return bad("Reading speed out of range");

  const tests = Array.isArray(article.tests)
    ? (article.tests as ArticleQuestion[])
    : [];
  if (variant === "UNDERSTANDING" && !tests.length) {
    return bad("Article has no questions");
  }
  // The intro test also scores the quiz on its FASTREADING attempt.
  const hasAnswers = Object.keys(answers).length > 0;
  const correct =
    tests.length && (variant === "UNDERSTANDING" || hasAnswers)
      ? calculateQuizScore(
          answers as Record<string, string>,
          tests.map((item, index) => ({ [index]: String(item?.answer ?? "") })),
        )
      : 0;

  return {
    variant,
    wpm,
    correct,
    durationSec,
    ...(variant === "UNDERSTANDING" ? { totalQuiz: tests.length } : {}),
  };
}

export async function POST(req: Request) {
  // Students record attempts for themselves; staff may only preview a score.
  const auth = await requireAuth([...STAFF, "STUDENT"]);
  if (auth.error) return auth.error;
  const { user } = auth;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return bad("Invalid JSON");
  }
  if (!body || typeof body !== "object") return bad("Invalid body");

  // Only staff preview: a student trying answers without a saved attempt
  // could find the right ones.
  const preview = !isStudent(user) && body.preview === true;
  if (!isStudent(user) && !preview) return forbidden();
  const studentId = isStudent(user) ? sessionStudentId(user) : null;
  if (isStudent(user) && !studentId) return forbidden();

  try {
    const score = await scoreAttempt(user, body);
    if (score instanceof NextResponse) return score;

    // Staff preview: the score, nothing saved.
    if (preview) return NextResponse.json(score, { status: 200 });

    const attempt = await prisma.attempt.create({
      data: { ...score, studentId: studentId! },
    });
    return NextResponse.json(attempt, { status: 200 });
  } catch (err) {
    console.error(err);
    return prismaErrorResponse(err);
  }
}
