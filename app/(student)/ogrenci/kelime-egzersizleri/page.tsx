import React from "react";
import ExerciseDetail from "@/app/(student)/ogrenci/(utils)/components/exerciseDetail/exerciseDetail";

export const metadata = {
  title: "Kelime Egzersiz | Etkin Hızlı Okuma",
  description: "Hızlı okuma pratik platformu",
};

export default async function page() {
  return <ExerciseDetail pathName="/ogrenci/kelime-egzersizleri" />;
}
