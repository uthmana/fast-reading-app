// Server only: signs certificate links with a server secret (node:crypto).
import { createHmac, timingSafeEqual } from "crypto";
import prisma from "@/prisma/prisma";
import { generateCertificateSerial } from "./helpers";

/*
 * The serial (HB-<start yyyymm>-<student id>) is guessable, and the page is
 * public so anyone can verify a certificate by scanning its QR code. A link
 * only opens the certificate when it also carries `sig`, an HMAC of the
 * serial under a server secret, so names can't be found by trying serials.
 * Nothing is stored: changing the secret invalidates every link.
 */

const SIG_BYTES = 16; // 128 bits, base64url → 22 characters
const CONTEXT = "sertifika:v1:"; // keeps these MACs apart from other uses of the secret

function secret() {
  const s = process.env.CERTIFICATE_SECRET || process.env.NEXTAUTH_SECRET;
  if (!s) throw new Error("CERTIFICATE_SECRET or NEXTAUTH_SECRET must be set");
  return s;
}

export function signCertificateSerial(serial: string) {
  return createHmac("sha256", secret())
    .update(CONTEXT + serial)
    .digest()
    .subarray(0, SIG_BYTES)
    .toString("base64url");
}

/**
 * Constant-time check; false for a missing or malformed signature. Compares
 * the text, not the decoded bytes: the last base64url character carries 4
 * unused bits, so decoding would accept several spellings of one signature.
 */
export function isValidCertificateSignature(serial: string, sig?: string) {
  if (!sig || !/^[A-Za-z0-9_-]{22}$/.test(sig)) return false;
  const given = Buffer.from(sig, "ascii");
  const expected = Buffer.from(signCertificateSerial(serial), "ascii");
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/** Relative link to a serial's certificate page, signature included. */
export function certificatePath(serial: string) {
  const params = new URLSearchParams({
    serial,
    sig: signCertificateSerial(serial),
  });
  return `/sertifika?${params}`;
}

/**
 * The signed certificate link for a student who has finished every lesson,
 * or null. Reads startDate from the database, like the page's own check, so
 * the link matches what the page will verify.
 */
export async function getStudentCertificatePath(studentId: number) {
  const student = await prisma.student.findUnique({
    where: { id: studentId },
    select: { id: true, startDate: true },
  });
  if (!student?.startDate) return null;
  try {
    return certificatePath(
      generateCertificateSerial(student.id, student.startDate.toISOString()),
    );
  } catch {
    return null; // invalid start date
  }
}
