import prisma from "@/prisma/prisma";
import { NextRequest, NextResponse } from "next/server";
import { Words } from "@prisma/client";
import { extractPrismaErrMsg } from "@/prisma/prismaExtractErrMsg/prismaExtractErrMsg";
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
import { shuffleArray } from "@/app/(ogrenci)/ogrenci/(utils)/helpers/helpers";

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
        const words = await prisma.words.findMany({
          where: scoped({
            ...where,
            ...(studyGroup && {
              studyGroups: {
                some: {
                  group: studyGroup,
                },
              },
            }),
          }),
          include: {
            studyGroups: true,
          },
          take,
          orderBy: { updatedAt: "desc" },
        });

        if (onlywordsParam === "true") {
          const wordList = words.map((item) => item.word);
          return NextResponse.json(shuffleArray(wordList), { status: 200 });
        }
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
    const words = await prisma.words.findMany({
      where: listScope({
        ...(studyGroup && {
          studyGroups: {
            some: {
              group: studyGroup,
            },
          },
        }),
      }),
      include: {
        studyGroups: true,
      },
      take,
      orderBy: { updatedAt: "desc" },
    });

    if (onlywordsParam === "true") {
      const wordList = words.map((item) => item.word);
      return NextResponse.json(shuffleArray(wordList), { status: 200 });
    }

    return NextResponse.json(words, { status: 200 });
  } catch (e) {
    console.error("Prisma Error:", e);
    const { userMessage, technicalMessage } = extractPrismaErrMsg(e);
    return NextResponse.json(
      {
        error: userMessage,
        details: technicalMessage,
      },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  const auth = await requireAuth(STAFF);
  if (auth.error) return auth.error;

  const body: Words | any = await req.json();
  const { id, word, similarWord, studyGroups } = body;
  // Non-admins always own what they create; they cannot edit global content.
  const subscriberId = tenantSubscriberId(auth.user, body.subscriberId);
  if (!word || !studyGroups) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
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
            lpw: word?.length,
            wpc: word?.split(" ")?.length,
            studyGroups: {
              deleteMany: {},
              create: studyGroups.map((group: any) => ({
                group: group,
              })),
            },
          },
        });
        return NextResponse.json(words, { status: 200 });
      }
    }

    const words = await prisma.words.create({
      data: {
        word,
        similarWord,
        ...(subscriberId ? { subscriberId } : null),
        lpw: word?.length,
        wpc: word?.split(" ")?.length,
        studyGroups: {
          create: studyGroups.map((group: any) => ({
            group: group,
          })),
        },
      },
    });
    return NextResponse.json(words, { status: 201 });
  } catch (err) {
    console.log(err);
    return NextResponse.json({ error: "Kelime zaten mevcut" }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const auth = await requireAuth(STAFF);
  if (auth.error) return auth.error;

  const { id }: { id: number } = await req.json();

  if (!id) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }
  if (!(await isOwned(auth.user, "words", id))) return forbidden();

  try {
    await prisma.wordsStudyGroup.deleteMany({
      where: { wordsId: id },
    });
    await prisma.words.delete({
      where: { id },
    });

    return NextResponse.json({}, { status: 200 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Word does not exist" }, { status: 400 });
  }
}
