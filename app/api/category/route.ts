import { NextRequest, NextResponse } from "next/server";
import { prismaErrorResponse } from "@/app/api/(utils)/errorResponse";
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
      const categoryId = parseId(id);
      if (!categoryId) {
        return NextResponse.json(
          { error: "Geçersiz kayıt numarası." },
          { status: 400 },
        );
      }
      const category = await prisma.category.findFirst({
        where: scoped({ id: categoryId }),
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
  const title = typeof body.title === "string" ? body.title.trim() : "";
  // Left unchanged on edit when not sent.
  const description =
    typeof body.description === "string" ? body.description : undefined;
  const studyGroups = parseStudyGroups(body.studyGroups ?? []);
  if (!studyGroups) {
    return NextResponse.json({ error: "Geçersiz eğitim grubu." }, { status: 400 });
  }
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
              create: studyGroups.map((studyGroup) => ({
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
      return NextResponse.json(
        { error: "Kategori bulunamadı." },
        { status: 404 },
      );
    }

    const category = await prisma.category.create({
      data: {
        title,
        description,
        ...(subscriberId ? { subscriberId } : {}),
        studyGroups: {
          create: studyGroups.map((studyGroup) => ({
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
  if (!(await isOwned(auth.user, "category", id))) return forbidden();

  // The category's articles move to the default category before it goes.
  const defaultCategoryId = parseId(process.env.DEFAULT_CATEGORY_ID);
  if (!defaultCategoryId) {
    console.error("DEFAULT_CATEGORY_ID is not set: categories can't be deleted");
    return NextResponse.json(
      { error: "Kategori silme şu anda kullanılamıyor. Lütfen yöneticiye bildirin." },
      { status: 500 },
    );
  }
  if (id === defaultCategoryId) {
    return NextResponse.json({ error: "Bu kategori silinemez." }, { status: 400 });
  }

  try {
    // One transaction: the articles are never moved without the delete.
    await prisma.$transaction([
      prisma.article.updateMany({
        where: { categoryId: id },
        data: { categoryId: defaultCategoryId },
      }),
      prisma.category.delete({ where: { id } }),
    ]);
    return NextResponse.json({}, { status: 200 });
  } catch (err) {
    console.error(err);
    return prismaErrorResponse(err);
  }
}
