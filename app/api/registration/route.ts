import { NextRequest, NextResponse } from "next/server";
import {
  Prisma,
  Registration,
  RegistrationType,
  StudyGroup,
} from "@prisma/client";
import prisma from "@/prisma/prisma";
import { extractPrismaErrMsg } from "@/prisma/prismaExtractErrMsg/prismaExtractErrMsg";
import { requireAuth } from "@/app/(auth)/api/auth/apiAuth";
import { clientIp, rateLimit } from "../(utils)/rateLimit";

export async function GET(req: NextRequest) {
  const auth = await requireAuth(["ADMIN"]);
  if (auth.error) return auth.error;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (id) {
      const registedUser = await prisma.registration.findUnique({
        where: { id: parseInt(id) },
      });
      if (!registedUser) {
        return NextResponse.json(
          { error: "Başvuru bulunamadı." },
          { status: 404 },
        );
      }
      return NextResponse.json(registedUser, { status: 200 });
    }

    const classes = await prisma.registration.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(classes, { status: 200 });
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

const LIMITS = {
  name: 100,
  email: 254,
  phone: 30,
  companyInfo: 2000,
  message: 2000,
};
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9+()\-\s]*$/;
const REGISTRATION_TYPES = Object.values(RegistrationType) as string[];
const STUDY_GROUPS = Object.values(StudyGroup) as string[];

/** Optional trimmed string; null when empty, undefined when not a string. */
const optionalText = (value: unknown) =>
  value == null || value === ""
    ? null
    : typeof value === "string"
      ? value.trim() || null
      : undefined;

/**
 * Validates and normalises a registration body. Returns the clean data or a
 * Turkish error message for the form.
 */
function parseRegistration(body: any):
  | { data: Prisma.RegistrationCreateInput }
  | { error: string } {
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const phone = optionalText(body?.phone);
  const companyInfo = optionalText(body?.companyInfo);
  const message = optionalText(body?.message);
  const studyGroup = optionalText(body?.studyGroup);
  const type = body?.type ?? "GENERAL_INFO";

  if (!name || !email) return { error: "Ad ve e-posta zorunludur." };
  if (name.length > LIMITS.name) return { error: "Ad çok uzun." };
  if (email.length > LIMITS.email || !EMAIL_RE.test(email)) {
    return { error: "Geçerli bir e-posta adresi girin." };
  }
  if (
    phone === undefined ||
    (phone && (phone.length > LIMITS.phone || !PHONE_RE.test(phone)))
  ) {
    return { error: "Geçerli bir telefon numarası girin." };
  }
  if (companyInfo === undefined || (companyInfo?.length ?? 0) > LIMITS.companyInfo) {
    return { error: `Kurum bilgisi en fazla ${LIMITS.companyInfo} karakter olabilir.` };
  }
  if (message === undefined || (message?.length ?? 0) > LIMITS.message) {
    return { error: `Mesaj en fazla ${LIMITS.message} karakter olabilir.` };
  }
  if (!REGISTRATION_TYPES.includes(type)) {
    return { error: "Geçersiz başvuru türü." };
  }
  if (studyGroup === undefined || (studyGroup && !STUDY_GROUPS.includes(studyGroup))) {
    return { error: "Geçersiz eğitim grubu." };
  }

  return {
    data: {
      name,
      email,
      phone,
      companyInfo,
      message,
      studyGroup,
      type: type as RegistrationType,
    },
  };
}

// Public landing-page forms: a few submissions per IP per 10 minutes.
const SUBMIT_LIMIT = 5;
const SUBMIT_WINDOW_MS = 10 * 60 * 1000;

export async function POST(req: Request) {
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Geçersiz istek." }, { status: 400 });
  }

  const { id, isProcessed } = body ?? {};

  // Updating an existing registration is admin-only; creating is public.
  if (id) {
    const auth = await requireAuth(["ADMIN"]);
    if (auth.error) return auth.error;
  }

  const parsed = parseRegistration(body);
  if ("error" in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  // Only valid public submissions count (invalid ones never reach the DB).
  if (!id) {
    const limited = rateLimit(
      `registration:${clientIp(req)}`,
      SUBMIT_LIMIT,
      SUBMIT_WINDOW_MS,
    );
    if (!limited.ok) {
      return NextResponse.json(
        {
          error:
            "Çok fazla başvuru gönderildi. Lütfen daha sonra tekrar deneyin.",
        },
        { status: 429, headers: { "Retry-After": String(limited.retryAfter) } },
      );
    }
  }

  try {
    if (id) {
      const registrationId = Number(id);
      if (!Number.isInteger(registrationId)) {
        return NextResponse.json({ error: "Geçersiz kayıt." }, { status: 400 });
      }
      const exists = await prisma.registration.findUnique({
        where: { id: registrationId },
        select: { id: true },
      });
      if (!exists) {
        return NextResponse.json(
          { error: "Başvuru bulunamadı." },
          { status: 404 },
        );
      }
      const updated = await prisma.registration.update({
        where: { id: registrationId },
        data: {
          ...parsed.data,
          ...(typeof isProcessed === "boolean" ? { isProcessed } : {}),
        },
      });
      return NextResponse.json(updated, { status: 200 });
    }

    // isProcessed is never taken from the public form.
    const registration = await prisma.registration.create({
      data: parsed.data,
    });
    return NextResponse.json(registration, { status: 201 });
    //TODO: send notification email here
  } catch (err) {
    console.log(err);
    return NextResponse.json({ error: "Bu kullanıcı zaten kayıtlı." }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const auth = await requireAuth(["ADMIN"]);
  if (auth.error) return auth.error;

  const { id }: Registration = await req.json();
  if (!id) {
    return NextResponse.json({ error: "Zorunlu alanlar eksik." }, { status: 400 });
  }

  try {
    if (id) {
      const registerExit = await prisma.registration.delete({
        where: { id },
      });
      return NextResponse.json({}, { status: 201 });
    }
  } catch (err) {
    console.log(err);
    return NextResponse.json(
      { error: "Başvuru bulunamadı." },
      { status: 400 },
    );
  }
}
