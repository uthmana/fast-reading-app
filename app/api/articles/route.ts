import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import prisma from "@/prisma/prisma";
import {
  STAFF,
  forbidden,
  isOwned,
  requireAuth,
  scopeContentWhere,
  scopeWhere,
  isStudent,
  tenantSubscriberId,
} from "@/app/(auth)/api/auth/apiAuth";
import { parseFilter } from "../(utils)/queryFilter";
import {
  optionalId,
  parseId,
  parseStudyGroups,
  readJson,
  requireId,
} from "../(utils)/request";
import { withoutAnswers } from "@/app/(ogrenci)/ogrenci/(utils)/helpers/readingTest";
import { prismaErrorResponse } from "@/app/api/(utils)/errorResponse";

export async function GET(req: NextRequest) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;
  const { user } = auth;
  // Global articles (subscriberId null) plus the caller's subscriber's own.
  const scoped = (w?: Record<string, any>) => scopeContentWhere(user, w);
  // Students never get the answers: tests are scored by /api/attempts.
  const forUser = <T extends { tests?: unknown }>(article: T) =>
    isStudent(user) ? withoutAnswers(article) : article;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const categoryId = searchParams.get("categoryId");
    const hasQuestion = searchParams.get("hasQuestion");
    const whereParam = searchParams.get("where");
    const randomParam = searchParams.get("random");
    let where: any | undefined;

    const studyGroup = user?.student?.studyGroup;

    if (id) {
      const articleId = parseId(id);
      if (!articleId) {
        return NextResponse.json(
          { error: "Geçersiz kayıt numarası." },
          { status: 400 },
        );
      }
      const article = await prisma.article.findFirst({
        where: scoped({ id: articleId }),
      });

      if (!article) {
        return NextResponse.json(
          { error: "Metin bulunamadı." },
          { status: 404 },
        );
      }

      return NextResponse.json(forUser(article), { status: 200 });
    }

    // Options for the article dropdown: titles only. The chosen article is
    // then loaded by id.
    if (categoryId) {
      const parsedCategoryId = parseId(categoryId);
      if (!parsedCategoryId) {
        return NextResponse.json(
          { error: "Geçersiz kategori." },
          { status: 400 },
        );
      }
      const article = await prisma.article.findMany({
        where: scoped({
          categoryId: parsedCategoryId,
          ...(hasQuestion === "true" ? { hasQuestion: true } : {}),
          ...(studyGroup && {
            studyGroups: {
              some: {
                studyGroup: studyGroup,
              },
            },
          }),
        }),
        orderBy: { subscriberId: "desc" },
        select: { id: true, title: true },
      });

      if (!article) {
        return NextResponse.json(
          { error: "Metin bulunamadı." },
          { status: 404 },
        );
      }

      return NextResponse.json(article, { status: 200 });
    }

    if (whereParam) {
      const parsed = parseFilter(whereParam, {
        hasQuestion: "boolean",
        categoryId: "int",
      });
      if (parsed.error) return parsed.error;
      try {
        where = scoped(parsed.filter);

        if (randomParam === "true") {
          const total = await prisma.article.count({ where });
          if (total === 0) {
            return NextResponse.json(null, { status: 200 });
          }
          const randomIndex = Math.floor(Math.random() * total);
          const articles = await prisma.article.findFirst({
            where,
            skip: randomIndex,
            include: {
              category: {
                select: { id: true, title: true },
              },
              studyGroups: true,
            },
            orderBy: { subscriberId: "desc" },
          });
          return NextResponse.json(articles && forUser(articles), {
            status: 200,
          });
        }

        const articles = await prisma.article.findMany({
          where,
          orderBy: { subscriberId: "desc" },
          include: {
            category: {
              select: { id: true, title: true },
            },
            studyGroups: true,
          },
        });
        return NextResponse.json(articles.map(forUser), { status: 200 });
      } catch (err) {
        return NextResponse.json(
          { error: "Invalid 'where' parameter" },
          { status: 400 },
        );
      }
    }

    // Management list: staff only see their own kurum's articles (ADMIN sees
    // all); students also get global ones.
    const articles = await prisma.article.findMany({
      where: isStudent(user) ? scoped() : scopeWhere(user, undefined),
      orderBy: { createdAt: "desc" },
      include: {
        studyGroups: true,
        category: {
          select: { id: true, title: true },
        },
      },
    });
    return NextResponse.json(articles.map(forUser), { status: 200 });
  } catch (e) {
    console.error("Prisma Error:", e);
    return prismaErrorResponse(e);
  }
}

export async function POST(req: Request) {
  const auth = await requireAuth(STAFF);
  if (auth.error) return auth.error;
  const { user } = auth;

  const json = await readJson(req);
  if (json.error) return json.error;
  const { body } = json;
  const parsedId = optionalId(body.id);
  if (parsedId.error) return parsedId.error;
  const { id } = parsedId;
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description =
    typeof body.description === "string" ? body.description : "";
  const categoryId = parseId(body.categoryId);
  const active = typeof body.active === "boolean" ? body.active : undefined;
  // Questions are a JSON list; anything else would break the reading tests.
  const tests: unknown[] | undefined =
    body.tests == null ? undefined : body.tests;
  if (tests !== undefined && !Array.isArray(tests)) {
    return NextResponse.json({ error: "Geçersiz soru listesi." }, { status: 400 });
  }
  const studyGroups =
    body.studyGroups == null ? [] : parseStudyGroups(body.studyGroups);
  if (!studyGroups) {
    return NextResponse.json({ error: "Geçersiz eğitim grubu." }, { status: 400 });
  }
  // Non-admins always own what they create; they cannot edit global content.
  const subscriberId = tenantSubscriberId(user, body.subscriberId);

  if (!title || !description || !categoryId) {
    return NextResponse.json({ error: "Zorunlu alanlar eksik." }, { status: 400 });
  }
  const category = await prisma.category.findFirst({
    where: scopeContentWhere(user, { id: categoryId }),
    select: { id: true },
  });
  if (!category) return forbidden();
  if (id && !(await isOwned(user, "article", id))) return forbidden();

  try {
    if (id) {
      const articleExit = await prisma.article.findUnique({
        where: { id },
      });
      if (articleExit) {
        const article = await prisma.article.update({
          where: { id },
          data: {
            title,
            description,
            studyGroups: {
              deleteMany: {},
              create: studyGroups.map((studyGroup) => ({ studyGroup })),
            },
            ...(subscriberId ? { subscriberId } : null),
            hasQuestion: !!tests?.length,
            active,
            tests: tests as Prisma.InputJsonValue | undefined,
            category: {
              connect: { id: categoryId },
            },
          },
        });
        return NextResponse.json(article, { status: 200 });
      }
      return NextResponse.json({ error: "Metin bulunamadı." }, { status: 404 });
    }

    const article = await prisma.article.create({
      data: {
        title,
        description,
        studyGroups: {
          create: studyGroups.map((studyGroup) => ({ studyGroup })),
        },
        ...(subscriberId ? { subscriberId } : null),
        hasQuestion: !!tests?.length,
        active,
        tests: tests as Prisma.InputJsonValue | undefined,
        category: {
          connect: { id: categoryId },
        },
      },
    });
    return NextResponse.json(article, { status: 201 });
  } catch (err) {
    console.error(err);
    return prismaErrorResponse(err);
  }
}

export async function DELETE(req: Request) {
  const auth = await requireAuth(STAFF);
  if (auth.error) return auth.error;

  const json = await readJson(req);
  if (json.error) return json.error;
  const parsedId = requireId(json.body.id);
  if (parsedId.error) return parsedId.error;
  const { id } = parsedId;
  if (!(await isOwned(auth.user, "article", id))) return forbidden();

  try {
    await prisma.article.delete({ where: { id } });
    return NextResponse.json({}, { status: 200 });
  } catch (err) {
    console.error(err);
    return prismaErrorResponse(err);
  }
}
