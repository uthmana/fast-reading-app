import type { Metadata } from "next";
import { headers } from "next/headers";
import { cache } from "react";
import {
  buildVerifyUrl,
  parseCertificateSerial,
  verifyStudent,
} from "./helpers";
import {
  certificatePath,
  isValidCertificateSignature,
} from "./certificateLink";
import CertificateView from "./components/certificateView/CertificateView";
import NotFound from "./components/notFound/NotFound";
import "./style.css";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ serial?: string; sig?: string }>;

/**
 * The verified certificate for the link, or null. The signature is checked
 * before the database, so an unsigned or forged link learns nothing (not
 * even whether the serial exists) and gets the same not-found page.
 */
const verifySignedSerial = cache(async (serial?: string, sig?: string) => {
  const { decodedSerial, studentId, isValid } = parseCertificateSerial(serial);
  if (!isValid || !isValidCertificateSignature(decodedSerial, sig)) return null;
  const { cert } = await verifyStudent(studentId, decodedSerial);
  return cert;
});

// Shared by generateMetadata and the page; cache() runs the lookup once.
async function loadCertificate(searchParams: SearchParams) {
  const { serial, sig } = await searchParams;
  return verifySignedSerial(serial, sig);
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: SearchParams;
}): Promise<Metadata> {
  const cert = await loadCertificate(searchParams);
  if (!cert) return { title: "Sertifika bulunamadı" };
  return { title: `${cert.holderName} · ${cert.program} Sertifikası` };
}

export default async function CertificatePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const cert = await loadCertificate(searchParams);
  if (!cert) return <NotFound />;

  const verifyUrl = buildVerifyUrl(
    await headers(),
    certificatePath(cert.serial),
  );

  return <CertificateView cert={cert} verifyUrl={verifyUrl} />;
}
