import { studyGroupOptions } from "@/app/(student)/ogrenci/(utils)/constants/constants";
import type { FormField } from "@/app/(landing)/(utils)/components/form/types";

// maxlength values stay within the limits in app/api/registration/route.ts.
export const registerFields = [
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
    span: "half",
  },
  {
    key: "studyGroup",
    label: "Eğitim Grubunuz",
    placeholder: "Seçiniz",
    type: "select",
    options: studyGroupOptions,
    required: true,
    span: "half",
  },
  {
    key: "message",
    label: "Açıklama",
    type: "textarea",
    required: false,
    rows: 3,
    maxlength: 2000,
  },
] as const satisfies readonly FormField[];
