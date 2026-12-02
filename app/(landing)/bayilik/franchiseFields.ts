import type { FormField } from "@/app/(landing)/(utils)/components/form/types";

// maxlength values stay within the limits in app/api/registration/route.ts.
export const franchiseFields = [
  {
    key: "name",
    label: "Ad Soyad",
    placeholder: "Ad Soyad",
    type: "text",
    required: true,
    maxlength: 50,
    autoComplete: "name",
    span: "half",
  },
  {
    key: "email",
    label: "E-Posta",
    placeholder: "ornek@mail.com",
    type: "email",
    required: true,
    maxlength: 100,
    autoComplete: "email",
    span: "half",
  },
  {
    key: "phone",
    label: "Telefon numaranız",
    placeholder: "05xx xxx xx xx",
    type: "tel",
    required: true,
    maxlength: 17,
    autoComplete: "tel",
  },
  {
    key: "companyInfo",
    label: "Kurumsal Bilgileriniz",
    type: "textarea",
    required: true,
    rows: 2,
    maxlength: 2000,
  },
  {
    key: "message",
    label: "Paylaşmak İstediğiniz İlave Bilgiler",
    type: "textarea",
    required: false,
    rows: 2,
    maxlength: 2000,
  },
] as const satisfies readonly FormField[];
