import type { Metadata } from "next";
import { headers } from "next/headers";
import {
  buildVerifyUrl,
  parseCertificateSerial,
  verifyStudent,
} from "./helpers";
import CertificateView from "./components/certificateView/CertificateView";
import NotFound from "./components/notFound/NotFound";
import "./style.css";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ serial?: string }>;
}): Promise<Metadata> {
  const { serial } = await searchParams;
  const { decodedSerial, studentId, isValid } = parseCertificateSerial(serial);

  if (!isValid) return { title: "Sertifika bulunamadı" };
  const { cert } = await verifyStudent(studentId, decodedSerial);
  if (!cert) return { title: "Sertifika bulunamadı" };
  return { title: `${cert.holderName} · ${cert.program} Sertifikası` };
}

export default async function CertificatePage({
  searchParams,
}: {
  searchParams: Promise<{ serial?: string }>;
}) {
  const { serial } = await searchParams;
  const { decodedSerial, studentId, isValid } = parseCertificateSerial(serial);

  if (!isValid) return <NotFound />;
  const { isVerified, cert } = await verifyStudent(studentId, decodedSerial);
  if (!isVerified) return <NotFound />;

  const verifyUrl = buildVerifyUrl(await headers(), cert.serial);

  return <CertificateView cert={cert} verifyUrl={verifyUrl} />;
}
