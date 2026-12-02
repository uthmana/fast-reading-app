import React from "react";

import {
  MdHome,
  MdPerson,
  MdOutlineArticle,
  MdGroups,
  //  MdBusiness,
  MdPayment,
  MdAppRegistration,
  MdImportExport,
} from "react-icons/md";

const routes = [
  {
    name: "Panel",
    path: "/admin",
    description: "",
    icon: <MdHome />,
    roles: ["ADMIN"],
  },
  {
    name: "Kurs Yönetimi",
    description: "",
    path: "/admin/classes",
    icon: <MdGroups />,
    children: [
      { name: "Öğretmenler", path: "/admin/teachers" },
      { name: "Sınıflar", path: "/admin/classes" },
      { name: "Öğrenciler", path: "/admin/students" },
    ],
  },
  {
    name: "Özelleştirme",
    description: "",
    path: "/admin/category",
    icon: <MdOutlineArticle />,
    children: [
      //{ name: "Dersler", path: "/admin/lessons" },
      { name: "Kategoriler", path: "/admin/category" },
      { name: "Makaleler", path: "/admin/articles" },
      { name: "Kelimeler", path: "/admin/words" },
      { name: "Videolar", path: "/admin/videos" },
    ],
  },
  {
    name: "Kullanıcı Ayarları",
    path: "/admin/users",
    description: "",
    icon: <MdPerson />,
    children: [{ name: "Kullanıcılar", path: "/admin/users" }],
  },
  {
    name: "Başvurular",
    path: "/admin/registration",
    description: "",
    icon: <MdAppRegistration />,
  },
  {
    name: "Cari Hareketler",
    path: "/admin/billing",
    description: "",
    icon: <MdPayment />,
  },
  {
    name: "Veri Aktarımları",
    path: "/admin/datatransfers",
    description: "Verileri Excel olarak dışa aktarın veya içe aktarın",
    icon: <MdImportExport />,
  },
  // {
  //   name: "Firma Bilgileri",
  //   path: "/admin/company",
  //   description: "",
  //   icon: <MdBusiness />,
  //   roles: ["ADMIN"],
  // },
];
export default routes;
