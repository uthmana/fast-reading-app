import { NextRequest, NextResponse } from "next/server";
import { Category, StudyGroup } from "@prisma/client";
import { extractPrismaErrMsg } from "@/prisma/prismaExtractErrMsg/prismaExtractErrMsg";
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

export async function GET(req: NextRequest) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;
  const { user } = auth;
  const subscriberId = user.subscriberId ?? null;
  // Global categories (subscriberId null) plus the caller's subscriber's own.
  const scoped = (w?: Record<string, any>) => scopeContentWhere(user, w);

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const subscriberOptionsParam = searchParams.get("subscriber-options");
    const isByStudygroup = searchParams.get("studygroup");
    const studyGroup = user?.student?.studyGroup;

    // No client filters these by `where`; reject it rather than build raw
    // Prisma filters from the URL.
    const parsed = parseFilter(searchParams.get("where"), {});
    if (parsed.error) return parsed.error;

    if (isByStudygroup === "true" && studyGroup) {
      const categories = await prisma.category.findMany({
        where: scoped({
          studyGroups: {
            some: {
              studyGroup: {
                in: [studyGroup],
              },
            },
          },
        }),
        include: {
          studyGroups: true,
        },
      });
      return NextResponse.json(categories, { status: 200 });
    }

    if (id) {
      const category = await prisma.category.findFirst({
        where: scoped({ id: parseInt(id) }),
      });

      if (!category) {
        return NextResponse.json(
          { error: "Kategori bulunamadı." },
          { status: 404 },
        );
      }

      return NextResponse.json(category, { status: 200 });
    }

    if (subscriberOptionsParam && subscriberId) {
      const categories = await prisma.category.findMany({
        where: { subscriberId: subscriberId },
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json(categories, { status: 200 });
    }

    // Management list: staff only see their own kurum's categories (ADMIN
    // sees all). Option lists (`?studygroup=true` from the article form, which
    // lands here for staff) and students also get global ones.
    const optionList = isByStudygroup === "true" || isStudent(user);
    const categories = await prisma.category.findMany({
      where: optionList ? scoped() : scopeWhere(user, undefined),
      orderBy: { updatedAt: "desc" },
      include: {
        studyGroups: true,
      },
    });
    return NextResponse.json(categories, { status: 200 });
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

  const body = await req.json();
  const { id, title, description, studyGroups } = body;
  // Non-admins always own what they create; they cannot edit global content.
  const subscriberId = tenantSubscriberId(auth.user, body.subscriberId);

  if (!title) {
    return NextResponse.json({ error: "Zorunlu alanlar eksik." }, { status: 400 });
  }
  if (id && !(await isOwned(auth.user, "category", id))) return forbidden();

  try {
    if (id) {
      const categoryExists = await prisma.category.findUnique({
        where: { id },
      });

      if (categoryExists) {
        const category = await prisma.category.update({
          where: { id },
          data: {
            title,
            description,
            ...(subscriberId ? { subscriberId } : {}),
            studyGroups: {
              deleteMany: {},
              create: (studyGroups ?? []).map((studyGroup: StudyGroup) => ({
                studyGroup,
              })),
            },
          },
          include: {
            studyGroups: true,
          },
        });

        return NextResponse.json(category, { status: 200 });
      }
    }

    const category = await prisma.category.create({
      data: {
        title,
        description,
        ...(subscriberId ? { subscriberId } : {}),
        studyGroups: {
          create: (studyGroups ?? []).map((studyGroup: StudyGroup) => ({
            studyGroup,
          })),
        },
      },
      include: {
        studyGroups: true,
      },
    });

    return NextResponse.json(category, { status: 201 });
  } catch (err) {
    console.log(err);

    return NextResponse.json(
      { error: "Bu kategori zaten var." },
      { status: 400 },
    );
  }
}

export async function DELETE(req: Request) {
  const auth = await requireAuth(STAFF);
  if (auth.error) return auth.error;

  const { id }: Category = await req.json();
  if (!id) {
    return NextResponse.json({ error: "Zorunlu alanlar eksik." }, { status: 400 });
  }
  if (!(await isOwned(auth.user, "category", id))) return forbidden();

  try {
    if (id) {
      const DEFAULT_CATEGORY_ID_INT = parseInt(
        process.env.DEFAULT_CATEGORY_ID || "0",
      );

      if (id === DEFAULT_CATEGORY_ID_INT) {
        return NextResponse.json(
          { error: "Bu kategori silinemez" },
          { status: 400 },
        );
      }
      await prisma.article.updateMany({
        where: { categoryId: id },
        data: {
          categoryId: DEFAULT_CATEGORY_ID_INT,
        },
      });
      await prisma.category.delete({
        where: { id },
      });
      return NextResponse.json({}, { status: 201 });
    }
  } catch (err) {
    console.log(err);
    return NextResponse.json(
      {
        error:
          "Bu kategori diğer makalelerde kullanılmaktadır. Önce bu makalelerdeki ilişkilendirmeleri kaldırın.",
      },
      { status: 400 },
    );
  }
}
