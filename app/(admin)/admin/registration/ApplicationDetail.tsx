"use client";

import Link from "next/link";
import React from "react";
import {
  MdCalendarToday,
  MdCheckCircle,
  MdEmail,
  MdPersonAdd,
  MdPhone,
} from "react-icons/md";
import { RegistrationTypes } from "../(utils)/lib/dataModel";
import { formatDateTime } from "../(utils)/helpers";
import { studyGroupOptions } from "../(utils)/constants/constant";

const TYPE_LABELS: Record<string, string> = {
  TRIAL_CLASS: "Öğrenci Kaydı",
  FRANCHISE: "Bayilik",
  GENERAL_INFO: "Bilgi Talebi",
};

const studyGroupName = (value?: string | null) =>
  studyGroupOptions.find((o) => o.value === value)?.name ?? value;

/** Label + value tile on a light-blue background. */
function InfoTile({
  label,
  children,
  wide = false,
}: {
  label: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <div
      className={`min-w-0 rounded-lg border border-brand-tertiary-100 bg-brand-tertiary-10 px-4 py-3 ${
        wide ? "sm:col-span-2" : ""
      }`}
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
        {label}
      </p>
      <div className="mt-1 break-words text-sm font-medium text-brand-primary-200">
        {children ?? <span className="text-gray-400">—</span>}
      </div>
    </div>
  );
}

/** Email/phone row that opens the mail or phone app. */
function ContactLink({
  href,
  icon,
  label,
  value,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <a
      href={href}
      className="group flex min-w-0 items-center gap-3 rounded-lg border border-brand-tertiary-100 px-4 py-3 transition hover:border-brand-primary-50 hover:bg-brand-tertiary-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50"
    >
      <span
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-tertiary-50 text-brand-primary-100 transition group-hover:bg-brand-primary-100 group-hover:text-white [&_svg]:h-5 [&_svg]:w-5"
      >
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-xs text-gray-500">{label}</span>
        <span className="block truncate text-sm font-semibold text-brand-primary-200">
          {value}
        </span>
      </span>
    </a>
  );
}

/**
 * Body of the "Başvuru Detayı" popup: status and type, contact links, the
 * applicant's details and message, and the action to create the account
 * (student for trial classes, user for franchise applications).
 */
export default function ApplicationDetail({
  registration,
}: {
  registration: RegistrationTypes;
}) {
  const isFranchise = registration.type === "FRANCHISE";
  const createHref = `/admin/${isFranchise ? "users" : "students"}?regno=${
    registration.id
  }`;

  return (
    <div className="space-y-5 px-6 sm:px-8">
      {/* Status, type and date */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-semibold ${
            registration.isProcessed
              ? "bg-emerald-50 text-emerald-700"
              : "bg-amber-50 text-amber-700"
          }`}
        >
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 rounded-full ${
              registration.isProcessed ? "bg-emerald-500" : "bg-amber-500"
            }`}
          />
          {registration.isProcessed ? "İşlem Yapıldı" : "Beklemede"}
        </span>
        <span className="rounded-full bg-brand-tertiary-50 px-2.5 py-1 font-semibold text-brand-primary-100">
          {TYPE_LABELS[registration.type] ?? registration.type}
        </span>
        <span className="ml-auto inline-flex items-center gap-1.5 text-gray-500">
          <MdCalendarToday className="h-3.5 w-3.5" aria-hidden="true" />
          {formatDateTime(registration.createdAt, true)}
        </span>
      </div>

      {/* Contact */}
      <section aria-labelledby="basvuru-iletisim">
        <h3
          id="basvuru-iletisim"
          className="mb-2 font-oswald text-base text-brand-primary-200"
        >
          İletişim
        </h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <ContactLink
            href={`mailto:${registration.email}`}
            icon={<MdEmail />}
            label="E-posta"
            value={registration.email}
          />
          {registration.phone ? (
            <ContactLink
              href={`tel:${registration.phone.replace(/\s+/g, "")}`}
              icon={<MdPhone />}
              label="Telefon"
              value={registration.phone}
            />
          ) : (
            <InfoTile label="Telefon">{null}</InfoTile>
          )}
        </div>
      </section>

      {/* Details */}
      <section aria-labelledby="basvuru-bilgiler">
        <h3
          id="basvuru-bilgiler"
          className="mb-2 font-oswald text-base text-brand-primary-200"
        >
          Başvuru Bilgileri
        </h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <InfoTile label="Ad Soyad">{registration.name}</InfoTile>
          {isFranchise ? (
            <InfoTile label="Kurum Bilgisi" wide>
              {registration.companyInfo ? (
                <span className="whitespace-pre-wrap">
                  {registration.companyInfo}
                </span>
              ) : null}
            </InfoTile>
          ) : (
            <InfoTile label="Eğitim Grubu">
              {studyGroupName(registration.studyGroup) || null}
            </InfoTile>
          )}
        </div>
      </section>

      {/* Message */}
      <section aria-labelledby="basvuru-mesaj">
        <h3
          id="basvuru-mesaj"
          className="mb-2 font-oswald text-base text-brand-primary-200"
        >
          Mesaj
        </h3>
        {registration.message ? (
          <blockquote className="whitespace-pre-wrap rounded-lg border-l-4 border-brand-primary-50 bg-brand-tertiary-10 px-4 py-3 text-sm leading-relaxed text-gray-700">
            {registration.message}
          </blockquote>
        ) : (
          <p className="rounded-lg border border-dashed border-brand-tertiary-100 px-4 py-3 text-sm text-gray-500">
            Mesaj bırakılmamış.
          </p>
        )}
      </section>

      {/* Action */}
      <div className="flex flex-col gap-3 border-t border-brand-tertiary-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
        {registration.isProcessed ? (
          <p className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700">
            <MdCheckCircle className="h-5 w-5" aria-hidden="true" />
            Bu başvuru için kayıt oluşturuldu.
          </p>
        ) : (
          <>
            <p className="text-sm text-gray-500">
              {isFranchise
                ? "Başvuru bilgileriyle yeni bir kurum kullanıcısı oluşturun."
                : "Başvuru bilgileriyle yeni bir öğrenci kaydı oluşturun."}
            </p>
            <Link
              href={createHref}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-brand-secondary-300 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-secondary-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 focus-visible:ring-offset-2"
            >
              <MdPersonAdd className="h-5 w-5" aria-hidden="true" />
              {isFranchise ? "Kullanıcı oluştur" : "Öğrenci kaydı oluştur"}
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
