"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { getInputTypeValue } from "@/app/(ogrenci)/ogrenci/(utils)/helpers/helpers";
import { companyInfo } from "@/app/(ogrenci)/ogrenci/(utils)/constants/constants";
import YearNow from "@/app/(landing)/(utils)/components/yearNow";
import FormBuilder from "@/app/(ogrenci)/ogrenci/(utils)/components/form/formBuilder";
import { loginFields } from "./loginFields";
import Icon from "@/app/(ogrenci)/ogrenci/(utils)/components/icons/Icon";
import { fetchData } from "@/app/(ogrenci)/ogrenci/(utils)/lib/fetchData/fetchData";

type ValuesTypes = {
  isValid: boolean;
  formData: any;
  event: React.FormEvent;
};

type Props = {
  isAdmin?: boolean;
};

export default function LoginClient({ isAdmin = false }: Props) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resError, setResError] = useState("" as any);

  const handleFormSubmit = async (values: ValuesTypes) => {
    const { isValid, formData, event } = values;
    event.preventDefault();
    if (!isValid) return;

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
          setResError(
            "Kursunuz Süresi Dolmuştur. Lütfen Sistem Yöneticisi ile Görüşünüz...",
          );
          setIsSubmitting(false);
          return;
        }

        if (resData?.Student?.endDate) {
          const now = new Date();
          const endDate = new Date(resData.Student.endDate);
          if (endDate < now) {
            setResError(
              "Kursunuz Süresi Dolmuştur. Lütfen Sistem Yöneticisi ile Görüşünüz...",
            );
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
        setResError("Kullanıcı Adı, E-posta, TC Kimlik No veya Parola Hatalı");
        setIsSubmitting(false);
      }
    } catch (error: any) {
      setResError(error.message || "Unexpected error");
      setIsSubmitting(false);
      console.error("Login error:", error);
    }
  };

  return (
    <section
      className="flex w-full relative justify-center items-center gap-2 h-screen bg-no-repeat bg-[url('/images/kutuphane-millet.png')] bg-center bg-cover
      before:absolute before:top-0 before:z-1 before:h-full before:left-0 before:w-full before:bg-gradient-to-b before:from-[#000000]/0  before:to-transparent before:to-[60%] before:bg-no-repeat before:bg-top  
      "
    >
      <div className="flex-1 h-full flex items-center">
        <div className="w-[90%] bg-white backdrop-blur-sm border border-white/30  rounded-lg lg:bg-none max-w-[460px] mx-auto p-8">
          <h1 className=" flex justify-center text-xl font-bold mb-1 mt-0">
            <span className="w-40">
              <Icon name="logo" logoText="Happy-Brains" className="h-10" />
            </span>
          </h1>
          {isAdmin ? (
            <p className="mb-7 text-base font-medium text-center">
              Kurum Yönetim Paneline Hoşgeldiniz.
            </p>
          ) : (
            <p className="mb-7 text-base font-medium text-center">
              Öğrenci Çalışma Platformuna Hoşgeldiniz.
            </p>
          )}

          <FormBuilder
            id={"login"}
            fields={loginFields}
            isSubmitting={isSubmitting}
            resError={resError}
            onSubmit={handleFormSubmit}
            submitBtnProps={{
              text: "Giriş Yap",
              type: "submit",
            }}
          />

          <div className="text-xs font-light pt-2 text-center">
            <div className="flex gap-2 mt-2  justify-center  flex-wrap items-center w-full md:flex-1 font-normal">
              <a
                href="/"
                className="text-blue-500 hover:underline opacity-75 hover:opacity-100"
              >
                🌐 {companyInfo?.name}
              </a>
              <a
                href={`tel:${companyInfo?.phone?.replaceAll(" ", "")}`}
                className="hover:underline opacity-75 hover:opacity-100"
              >
                {companyInfo?.phone}
              </a>
              <a
                href={`mailto:${companyInfo?.email}`}
                className="hover:underline text-black opacity-75 hover:opacity-100"
              >
                <span className="!text-gray-500">&#x2709;</span>{" "}
                {companyInfo?.email}
              </a>
            </div>
            <div className=" mt-2">
              © <YearNow /> Tüm Hakları saklıdır.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
