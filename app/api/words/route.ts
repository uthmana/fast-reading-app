import prisma from "@/prisma/prisma";
import { NextRequest, NextResponse } from "next/server";
import { Prisma, Words } from "@prisma/client";
import { prismaErrorResponse } from "@/app/api/(utils)/errorResponse";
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
  parseStudyGroups,
  readJson,
  requireId,
} from "../(utils)/request";
import { shuffleArray } from "@/app/(ogrenci)/ogrenci/(utils)/helpers/shuffle";

/**
 * Exercise word list: just the words, shuffled. With `take`, a random sample
 * of the whole pool, so a short list (seviye yükselt asks for 20) isn't the
 * same few words every time.
 */
async function loadWordList(where: Prisma.WordsWhereInput | undefined, take?: number) {
  if (take) {
    const ids = await prisma.words.findMany({ where, select: { id: true } });
    const picked = shuffleArray(ids)
      .slice(0, take)
      .map((row) => row.id);
    const rows = await prisma.words.findMany({
      where: { id: { in: picked } },
      select: { word: true },
    });
    return shuffleArray(rows.map((row) => row.word));
  }
  const rows = await prisma.words.findMany({ where, select: { word: true } });
  return shuffleArray(rows.map((row) => row.word));
}

const MAX_LIMIT = 100;

export async function GET(req: NextRequest) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;
  const { user } = auth;
  // Global words (subscriberId null) plus the caller's subscriber's own.
  const scoped = (w?: Record<string, any>) => scopeContentWhere(user, w);

  try {
    const { searchParams } = new URL(req.url);
    const whereParam = searchParams.get("where");
    const onlywordsParam = searchParams.get("onlywords");
    const limitParam = parseInt(searchParams.get("limit") ?? "", 10);
    // Cap result size; the exercises ask for at most 20.
    const take = Number.isInteger(limitParam)
      ? Math.min(Math.max(limitParam, 1), MAX_LIMIT)
      : undefined;

    const studyGroup = user?.student?.studyGroup;

    // Exercise word lists filter by letter count / words per chunk only.
    const parsed = parseFilter(whereParam, { lpw: "int", wpc: "int" });
    if (parsed.error) return parsed.error;
    const where = parsed.filter;

    if (where) {
      try {
        const filter = scoped({
          ...where,
          ...(studyGroup && {
            studyGroups: {
              some: {
                group: studyGroup,
              },
            },
          }),
        });

        if (onlywordsParam === "true") {
          return NextResponse.json(await loadWordList(filter, take), {
            status: 200,
          });
        }

        const words = await prisma.words.findMany({
          where: filter,
          include: {
            studyGroups: true,
          },
          take,
          orderBy: { updatedAt: "desc" },
        });
        return NextResponse.json(words, { status: 200 });
      } catch (err) {
        return NextResponse.json(
          { error: "Invalid 'where' parameter" },
          { status: 400 },
        );
      }
    }

    // Management list: staff only see their own kurum's words (ADMIN sees
    // all); students also get global ones.
    const listScope = (w: Record<string, any>) =>
      isStudent(user) ? scoped(w) : scopeWhere(user, w);
    const listWhere = listScope({
      ...(studyGroup && {
        studyGroups: {
          some: {
            group: studyGroup,
          },
        },
      }),
    });

    if (onlywordsParam === "true") {
      return NextResponse.json(await loadWordList(listWhere, take), {
        status: 200,
      });
    }

    const words = await prisma.words.findMany({
      where: listWhere,
      include: {
        studyGroups: true,
      },
      take,
      orderBy: { updatedAt: "desc" },
    });

    return NextResponse.json(words, { status: 200 });
  } catch (e) {
    console.error("Prisma Error:", e);
    return prismaErrorResponse(e);
  }
}

export async function POST(req: Request) {
  const auth = await requireAuth(STAFF);
  if (auth.error) return auth.error;

  const json = await readJson(req);
  if (json.error) return json.error;
  const { body } = json;
  const parsedId = optionalId(body.id);
  if (parsedId.error) return parsedId.error;
  const { id } = parsedId;
  const word = typeof body.word === "string" ? body.word.trim() : "";
  const studyGroups = parseStudyGroups(body.studyGroups);
  // Optional: store a blank one as null, like words added without it.
  const similarWord =
    typeof body.similarWord === "string" && body.similarWord.trim()
      ? body.similarWord.trim()
      : null;
  // Non-admins always own what they create; they cannot edit global content.
  const subscriberId = tenantSubscriberId(auth.user, body.subscriberId);
  if (!word || body.studyGroups == null) {
    return NextResponse.json({ error: "Zorunlu alanlar eksik." }, { status: 400 });
  }
  if (!studyGroups) {
    return NextResponse.json({ error: "Geçersiz eğitim grubu." }, { status: 400 });
  }
  if (id && !(await isOwned(auth.user, "words", id))) return forbidden();

  try {
    if (id) {
      const wordExit = await prisma.words.findUnique({
        where: { id },
      });
      if (wordExit) {
        const words = await prisma.words.update({
          where: { id },
          data: {
            word,
            similarWord,
            ...(subscriberId ? { subscriberId } : null),
            lpw: word.length,
            wpc: word.split(" ").length,
            studyGroups: {
              deleteMany: {},
              create: studyGroups.map((group) => ({
                group: group,
              })),
            },
          },
        });
        return NextResponse.json(words, { status: 200 });
      }
      return NextResponse.json({ error: "Kelime bulunamadı." }, { status: 404 });
    }

    const words = await prisma.words.create({
      data: {
        word,
        similarWord,
        ...(subscriberId ? { subscriberId } : null),
        lpw: word.length,
        wpc: word.split(" ").length,
        studyGroups: {
          create: studyGroups.map((group) => ({
            group: group,
          })),
        },
      },
    });
    return NextResponse.json(words, { status: 201 });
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
  if (!(await isOwned(auth.user, "words", id))) return forbidden();

  try {
    await prisma.$transaction([
      prisma.wordsStudyGroup.deleteMany({ where: { wordsId: id } }),
      prisma.words.delete({ where: { id } }),
    ]);
    return NextResponse.json({}, { status: 200 });
  } catch (err) {
    console.error(err);
    return prismaErrorResponse(err);
  }
}
