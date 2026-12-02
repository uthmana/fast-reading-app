"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { getInputTypeValue } from "@/app/(ogrenci)/ogrenci/(utils)/helpers/helpers";
import { companyInfo } from "@/app/(ogrenci)/ogrenci/(utils)/constants/constants";
import YearNow from "@/app/(landing)/(utils)/components/yearNow";
import PremiumBackground from "@/app/(landing)/(utils)/components/premiumBackground";
import Icon from "@/app/(ogrenci)/ogrenci/(utils)/components/icons/Icon";
import { fetchData } from "@/app/(ogrenci)/ogrenci/(utils)/lib/fetchData/fetchData";
import LoginForm, { LoginValues } from "./LoginForm";
import { loginContent } from "./loginContent";
import { LOGIN_ERRORS } from "../api/auth/loginErrors";

type Props = {
  isAdmin?: boolean;
};

const EXPIRED_MSG =
  "Kursunuzun süresi dolmuştur. Lütfen sistem yöneticisi ile görüşünüz.";
const WRONG_CREDENTIALS_MSG =
  "Kullanıcı adı, e-posta, TC kimlik no veya parola hatalı.";

/** Message for the code `authorize` threw (see LOGIN_ERRORS). */
const signInErrorMessage = (error?: string | null) => {
  switch (error) {
    case LOGIN_ERRORS.expired:
      return EXPIRED_MSG;
    case LOGIN_ERRORS.tooManyAttempts:
      return "Çok fazla hatalı giriş denemesi yapıldı. Lütfen 15 dakika sonra tekrar deneyin.";
    case LOGIN_ERRORS.server:
      return "Giriş şu anda yapılamıyor. Lütfen daha sonra tekrar deneyin.";
    default:
      return WRONG_CREDENTIALS_MSG;
  }
};

export default function LoginClient({ isAdmin = false }: Props) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resError, setResError] = useState("");
  const content = loginContent[isAdmin ? "institution" : "student"];

  const handleFormSubmit = async (formData: LoginValues) => {
    setIsSubmitting(true);
    setResError("");

    try {
      const res = await signIn("credentials", {
        redirect: false,
        ...formData,
      });
      if (res?.ok) {
        const where = getInputTypeValue(formData.name);
        if (!where) {
          throw new Error("Invalid user identifier");
        }
        const query = encodeURIComponent(JSON.stringify(where));

        const resData = await fetchData({
          apiPath: `/api/users?where=${query}`,
        });

        if (
          resData === null ||
          resData?.role === undefined ||
          resData?.active === false
        ) {
          setResError(EXPIRED_MSG);
          setIsSubmitting(false);
          return;
        }

        if (resData?.Student?.endDate) {
          const now = new Date();
          const endDate = new Date(resData.Student.endDate);
          if (endDate < now) {
            setResError(EXPIRED_MSG);
            setIsSubmitting(false);
            return;
          }
        }

        //  Redirect based on role
        if (typeof window !== "undefined") {
          if (resData.role === "STUDENT") {
            window.location.replace("/ogrenci");
          } else if (resData.role === "ADMIN") {
            window.location.replace("/admin");
          } else {
            window.location.replace("/admin/classes");
          }
        }
      } else {
        setResError(signInErrorMessage(res?.error));
        setIsSubmitting(false);
      }
    } catch (error: any) {
      setResError(error.message || "Beklenmeyen bir hata oluştu.");
      setIsSubmitting(false);
      console.error("Login error:", error);
    }
  };

  const phoneHref = companyInfo?.phone?.replaceAll(" ", "");

  return (
    <div className="relative grid min-h-dvh lg:grid-cols-2">
      {/* Brand panel (desktop only) */}
      <aside className="relative hidden overflow-hidden bg-brand-primary-200 text-white lg:flex">
        <PremiumBackground />
        <div className="relative z-10 flex w-full flex-col justify-between p-12 xl:p-16">
          {/* Spacer for the shared logo, which is positioned over this panel on desktop. */}
          <div className="h-10" aria-hidden="true" />

          <div className="max-w-md">
            <h2 className="font-oswald text-4xl font-semibold leading-tight xl:text-5xl">
              {content.headline}
            </h2>
            <p className="mt-4 text-base text-white/75">
              {content.description}
            </p>
            <ul className="mt-8 space-y-4">
              {content.benefits.map((benefit) => (
                <li key={benefit} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-secondary-300/20 text-brand-secondary-150">
                    <svg
                      viewBox="0 0 24 24"
                      className="h-3.5 w-3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="m5 12 5 5L20 7" />
                    </svg>
                  </span>
                  <span className="text-white/90">{benefit}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="text-xs text-white/50">
            © <YearNow /> {companyInfo?.name}. Tüm hakları saklıdır.
          </p>
        </div>
      </aside>

      {/* Form panel */}
      <section className="flex flex-col bg-white px-6 py-10 sm:px-10">
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center">
          <Link
            href="/"
            aria-label="Ana sayfa"
            className="mb-10 w-40 lg:absolute lg:left-12 lg:top-12 lg:z-20 lg:mb-0 lg:w-44 xl:left-16 xl:top-16"
          >
            <Icon
              name="logo"
              logoText={companyInfo.logo}
              className="h-10 w-full text-brand-primary-100 lg:text-white"
            />
          </Link>

          <h1 className="font-oswald text-3xl font-semibold text-brand-primary-200">
            {content.title}
          </h1>
          <p className="mb-8 mt-2 text-sm text-gray-600">{content.subtitle}</p>

          <LoginForm
            isSubmitting={isSubmitting}
            error={resError}
            onSubmit={handleFormSubmit}
          />

          <div className="my-8 h-px bg-gray-200" />

          <p className="text-center text-sm text-gray-600">
            {content.switchText}{" "}
            <Link
              href={content.switchHref}
              className="font-semibold text-brand-primary-100 hover:underline"
            >
              {content.switchLabel} →
            </Link>
          </p>
          <p className="mt-3 text-center text-sm">
            <Link href="/" className="text-gray-500 hover:text-gray-800">
              ← Ana sayfaya dön
            </Link>
          </p>
        </div>

        <footer className="mx-auto mt-10 flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs text-gray-500">
          {companyInfo?.phone ? (
            <a href={`tel:${phoneHref}`} className="hover:text-gray-800">
              {companyInfo.phone}
            </a>
          ) : null}
          {companyInfo?.phone && companyInfo?.email ? (
            <span aria-hidden="true">·</span>
          ) : null}
          {companyInfo?.email ? (
            <a
              href={`mailto:${companyInfo.email}`}
              className="hover:text-gray-800"
            >
              {companyInfo.email}
            </a>
          ) : null}
          <span className="w-full text-center lg:hidden">
            © <YearNow /> {companyInfo?.name}
          </span>
        </footer>
      </section>
    </div>
  );
}
