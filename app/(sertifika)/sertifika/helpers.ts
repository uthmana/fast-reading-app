import prisma from "@/prisma/prisma";
import { isCourseComplete } from "./completion";
import { companyInfo } from "@/app/(ogrenci)/ogrenci/(utils)/constants/constants";
import { isFilled } from "@/app/(landing)/(utils)/constants/landingContent";

export const brand = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME ?? companyInfo.name,
  tagline: process.env.NEXT_PUBLIC_BRAND_TAGLINE ?? "PROFESYONEL EĞİTİM",
  website: process.env.NEXT_PUBLIC_BRAND_WEBSITE ?? companyInfo.website,
  phone: process.env.NEXT_PUBLIC_BRAND_PHONE ?? companyInfo.phone,
  email: process.env.NEXT_PUBLIC_BRAND_EMAIL ?? companyInfo.email,
  signerLabel: "Yetkili",
  // Certificate artwork colours (exported as an image, so raw hex like the
  // chart/gauge colours): brand-secondary-300 and brand-primary-200.
  accent: "#FF7A00",
  ink: "#0B2545",
};

/**
 * Contact lines printed on the certificate: only real values, never an empty
 * or placeholder one (e.g. a phone ending in "XX").
 */
export const brandContacts = [
  brand.website.replace(/^https?:\/\//, ""),
  brand.email,
  brand.phone,
].filter(isFilled);

/**
 * The certificate for a serial whose signature the page has already checked
 * (see isValidCertificateSignature), or null when the student no longer
 * exists or hasn't finished the course. The signature proves the server
 * issued this serial, so the start month in it isn't compared with the
 * student's current startDate: editing the start date must not invalidate a
 * certificate that is already printed.
 */
export const verifyStudent = async (
  studentId: number,
  serial: string,
): Promise<
  { isVerified: true; cert: Certificate } | { isVerified: false; cert: null }
> => {
  try {
    const studentData = await prisma.student.findUnique({
      where: {
        id: studentId,
      },
      include: {
        user: { select: { name: true } },
        lessons: {
          include: {
            LessonExercise: true,
          },
        },
      },
    });
    if (!studentData) {
      return { isVerified: false, cert: null };
    }

    if (!studentData?.lessons || studentData?.lessons?.length === 0) {
      return { isVerified: false, cert: null };
    }

    if (!isCourseComplete(studentData.lessons)) {
      return { isVerified: false, cert: null };
    }

    const completionDates =
      studentData?.lessons.flatMap((item) =>
        item.LessonExercise.map((le: any) => new Date(le.updatedAt).getTime()),
      ) ?? [];

    const completionDate = completionDates.length
      ? new Date(Math.max(...completionDates))
      : null;

    return {
      isVerified: true,
      cert: {
        serial: serial,
        holderName: studentData.user?.name ?? "",
        program: "Anlayarak Hızlı Okuma",
        completionDate: completionDate?.toISOString() ?? null,
        heading: "BAŞARI SERTİFİKASI",
        description:
          `Yukarıda adı geçen katılımcı, "Anlayarak Hızlı Okuma" Eğitimini başarıyla tamamlamıştır. ` +
          `Bu sertifika, katılımcının becerilerini program ölçütlerine uygun şekilde geliştirdiğini belgelendirir. ` +
          `Kendisine eğitim ve mesleki yaşamında başarılar dileriz.`,
      },
    };
  } catch (error) {
    return { isVerified: false, cert: null };
  }
};

export const generateCertificateSerial = (
  studentId: number,
  startDate: string,
): string => {
  const date = new Date(startDate);

  if (Number.isNaN(date.getTime())) {
    throw new Error("Invalid student start date");
  }

  const yearMonth = `${date.getUTCFullYear()}${String(
    date.getUTCMonth() + 1,
  ).padStart(2, "0")}`;

  const formattedStudentId = String(studentId).padStart(6, "0");

  return `HB-${yearMonth}-${formattedStudentId}`;
};

export const parseCertificateSerial = (serial?: string) => {
  const decodedSerial = serial ? decodeURIComponent(serial) : "";

  const serialMatch = decodedSerial.match(/^HB-(\d{6})-(\d{6})$/);

  return {
    decodedSerial,
    studentId: serialMatch ? Number(serialMatch[2]) : 0,
    isValid: !!serialMatch,
  };
};

/** Dates on the certificate are Turkish calendar days, not UTC ones. */
const CERT_TIME_ZONE = "Europe/Istanbul";

/** dd.mm.yyyy in Istanbul time. */
export function formatDate(iso: string) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: CERT_TIME_ZONE,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).formatToParts(new Date(iso));
  const get = (type: string) => parts.find((p) => p.type === type)?.value;
  return `${get("day")}.${get("month")}.${get("year")}`;
}

/** The year in Istanbul time (the seal shows it). */
export function certificateYear(iso: string) {
  return Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: CERT_TIME_ZONE,
      year: "numeric",
    }).format(new Date(iso)),
  );
}

export type Certificate = {
  serial: string;
  holderName: string;
  program: string;
  completionDate: string | null;
  heading?: string;
  description?: string;
};

/**
 * Absolute URL for a certificate path (see certificatePath). The QR code and
 * the "Bağlantıyı kopyala" button share it, so scanning opens this same page.
 */
export function buildVerifyUrl(
  h: { get(name: string): string | null },
  path: string,
) {
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto =
    h.get("x-forwarded-proto") ??
    (host.startsWith("localhost") ? "http" : "https");
  const base = process.env.NEXT_PUBLIC_BASE_PATH || `${proto}://${host}`;
  return new URL(path, base).toString();
}
