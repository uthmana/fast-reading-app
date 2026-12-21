/** Cell styles; each has a renderer in `cellRenderers.tsx` ("string" and
 * "registrationType" render the value, mapped through `objectMap`). */
export type ColumnType =
  | "string"
  | "registrationType"
  | "date"
  | "fullDate"
  | "boolean"
  | "subscriber"
  | "currency"
  | "length"
  | "category"
  | "json"
  | "progress"
  | "studyGroup"
  | "userInfo";

export type TableColumn = {
  id: string;
  name: string;
  type: ColumnType;
  /** Display labels for raw values (also used by "boolean"). */
  objectMap?: Readonly<Record<string, string>>;
  /** One line, truncated at 10rem; full value in the tooltip. */
  nowrap?: boolean;
  /** Append the row count to the header. */
  totalCount?: boolean;
  /** "length": link prefix (row id is appended) and label. */
  link?: string;
  lengthName?: string;
};

export const columnsData = {
  usersColumn: [
    { id: "id", name: "#", type: "string" },
    { id: "name", name: "Adı Soyadı", type: "string" },
    { id: "username", name: "Kullanıcı Adı", type: "string" },
    { id: "tcId", name: "TC Kimlik No", type: "string" },
    { id: "email", name: "E-posta", type: "string" },
    { id: "active", name: "Durum", type: "boolean" },
    {
      id: "role",
      name: "Rolü",
      type: "string",
      objectMap: {
        ADMIN: "Yönetici",
        SUBSCRIBER: "Kurum",
        TEACHER: "Öğretmen",
      },
    },
    { id: "Subscriber", name: "Kredi", type: "subscriber" },
  ],
  studentColumn: [
    { id: "id", name: "#", type: "string" },
    { id: "name", name: "Öğrenci Adı", type: "userInfo" },
    { id: "email", name: "E-posta", type: "string" },
    { id: "studyGroup", name: "Eğitim Grubu", type: "studyGroup" },
    { id: "class", name: "Sınıf", type: "string", nowrap: true },
    { id: "endDate", name: "Bitiş Tarihi", type: "date" },
    { id: "progress", name: "Ödev", type: "progress" },
    { id: "active", name: "Durum", type: "boolean" },
  ],
  adminStudentColumn: [
    { id: "id", name: "#", type: "string" },
    { id: "name", name: "Öğrenci Adı", type: "userInfo" },
    { id: "email", name: "E-posta", type: "string" },
    { id: "subscriberName", name: "Kurum", type: "string", nowrap: true },
    { id: "studyGroup", name: "Eğitim Grubu", type: "studyGroup" },
    { id: "class", name: "Sınıf", type: "string", nowrap: true },
    { id: "endDate", name: "Bitiş Tarihi", type: "date" },
    { id: "progress", name: "Ödev", type: "progress" },
    { id: "active", name: "Durum", type: "boolean" },
  ],
  articlesColumn: [
    { id: "id", name: "#", type: "string" },
    { id: "title", name: "Başlık", type: "string" },
    { id: "category", name: "kategori", type: "category" },
    { id: "studyGroups", name: "Eğitim Grubu", type: "studyGroup" },
    { id: "hasQuestion", name: "Soru", type: "boolean" },
    { id: "tests", name: "Test", type: "json" },
    { id: "active", name: "Durum", type: "boolean" },
  ],
  adminArticlesColumn: [
    { id: "id", name: "#", type: "string" },
    { id: "title", name: "Başlık", type: "string" },
    { id: "category", name: "kategori", type: "category" },
    { id: "subscriberName", name: "Kurum", type: "string", nowrap: true },
    { id: "studyGroups", name: "Eğitim Grubu", type: "studyGroup" },
    { id: "hasQuestion", name: "Soru", type: "boolean" },
    { id: "tests", name: "Test", type: "json" },
    { id: "active", name: "Durum", type: "boolean" },
  ],
  categoryColumn: [
    { id: "id", name: "#", type: "string" },
    { id: "title", name: "Kategori Adı", type: "string" },
    { id: "studyGroups", name: "Eğitim Grubu", type: "studyGroup" },
    // { id: "description", name: "Açıklama", type: "string" },
  ],
  adminCategoryColumn: [
    { id: "id", name: "#", type: "string" },
    { id: "title", name: "Kategori Adı", type: "string" },
    { id: "subscriberName", name: "Kurum", type: "string", nowrap: true },
    { id: "studyGroups", name: "Eğitim Grubu", type: "studyGroup" },
  ],
  classColumn: [
    { id: "id", name: "#", type: "string" },
    { id: "name", name: "Sınıf Adı", type: "string" },
    { id: "studyGroup", name: "Eğitim Grubu", type: "studyGroup" },
    {
      id: "students",
      name: "Öğrenci",
      type: "length",
      lengthName: "Öğrenciler",
      link: "/admin/students?classId=",
    },
    { id: "active", name: "Durum", type: "boolean" },
  ],
  adminClassColumn: [
    { id: "id", name: "#", type: "string" },
    { id: "name", name: "Sınıf Adı", type: "string" },
    { id: "subscriberName", name: "Kurum", type: "string", nowrap: true },
    { id: "studyGroup", name: "Eğitim Grubu", type: "studyGroup" },
    {
      id: "students",
      name: "Öğrenci",
      type: "length",
      lengthName: "Öğrenciler",
      link: "/admin/students?classId=",
    },
    { id: "active", name: "Durum", type: "boolean" },
  ],
  teacherColumn: [
    { id: "id", name: "#", type: "string" },
    { id: "name", name: "Öğretmen Ad Soyad", type: "string" },
    { id: "active", name: "Durum", type: "boolean" },
  ],
  adminTeacherColumn: [
    { id: "id", name: "#", type: "string" },
    { id: "name", name: "Öğretmen Ad Soyad", type: "string" },
    { id: "subscriberName", name: "Kurum", type: "string", nowrap: true },
    { id: "active", name: "Durum", type: "boolean" },
  ],
  allWordsColumn: [
    { id: "id", name: "#", type: "string" },
    { id: "word", name: "kelime", type: "string" },
    { id: "similarWord", name: "Benzer", type: "string" },
    { id: "studyGroups", name: "Eğitim Grubu", type: "studyGroup" },
    { id: "wpc", name: "Seviye", type: "string" },
    { id: "lpw", name: "Harf", type: "string" },
  ],
  adminWordsColumn: [
    { id: "id", name: "#", type: "string" },
    { id: "word", name: "kelime", type: "string" },
    { id: "subscriberName", name: "Kurum", type: "string", nowrap: true },
    { id: "similarWord", name: "Benzer", type: "string" },
    { id: "studyGroups", name: "Eğitim Grubu", type: "studyGroup" },
    { id: "wpc", name: "Seviye", type: "string" },
    { id: "lpw", name: "Harf", type: "string" },
  ],
  billingColumn: [
    { id: "id", name: "#", type: "string" },
    { id: "name", name: "Öğrenci Adı", type: "string" },
    { id: "fee", name: "Tutar", type: "currency" },
    { id: "currency", name: "Para Birim", type: "string" },
    { id: "startDate", name: "Tarih", type: "fullDate", totalCount: true },
  ],
  adminBillingColumn: [
    { id: "id", name: "#", type: "string" },
    { id: "name", name: "Kurum", type: "string" },
    { id: "credit", name: "Kredi", type: "string" },
    { id: "price", name: "Tutar", type: "currency" },
    { id: "currency", name: "Para Birim", type: "string" },
    { id: "startDate", name: "Tarih", type: "fullDate", totalCount: true },
  ],
  registrationColumn: [
    { id: "id", name: "#", type: "string" },
    { id: "name", name: "Adı Soyadı", type: "string" },
    { id: "email", name: "E-posta", type: "string" },
    {
      id: "type",
      name: "Başvuru Türü",
      type: "registrationType",
      objectMap: { TRIAL_CLASS: "Öğrenci Kaydı", FRANCHISE: "Bayilik" },
    },
    { id: "message", name: "Mesaj", type: "string", nowrap: true },
    {
      id: "isProcessed",
      name: "İşlem Durumu",
      type: "boolean",
      objectMap: { true: "İşlem Yapıldı", false: "Beklemede" },
    },
    { id: "createdAt", name: "Başvuru Tarihi", type: "fullDate" },
  ],
  lessonsColumn: [
    { id: "order", name: "Ders", type: "string" },
    { id: "title", name: "Başlık", type: "string" },
    { id: "exerciseCount", name: "Egzersiz", type: "string" },
    { id: "totalMinutes", name: "Süre (dk, testler hariç)", type: "string" },
  ],
  dashboardSubscriberColumn: [
    { id: "name", name: "Kurum", type: "string" },
    { id: "students", name: "Öğrenci", type: "string" },
    { id: "credit", name: "Kredi", type: "string" },
    { id: "price", name: "Tutar", type: "currency" },
    { id: "createdAt", name: "Kayıt Tarihi", type: "date" },
  ],
  dashboardStudentColumn: [
    { id: "name", name: "Öğrenci Adı", type: "string" },
    { id: "studyGroup", name: "Eğitim Grubu", type: "studyGroup" },
    { id: "subscriber", name: "Kurum", type: "string" },
    { id: "createdAt", name: "Kayıt Tarihi", type: "date" },
  ],
  dashboardExpiringColumn: [
    { id: "name", name: "Öğrenci Adı", type: "string" },
    { id: "studyGroup", name: "Eğitim Grubu", type: "studyGroup" },
    { id: "subscriber", name: "Kurum", type: "string" },
    { id: "endDate", name: "Bitiş Tarihi", type: "date" },
  ],
} as const satisfies Record<string, readonly TableColumn[]>;

export type ColumnsKey = keyof typeof columnsData;
