import { Prisma } from "@prisma/client";

// Shown to panel and portal users, so in Turkish. `technicalMessage` keeps
// Prisma's own text for logs and the `details` field.
const GENERIC = "Beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.";

const MESSAGES: Record<string, string> = {
  P2000: "Girilen değer bu alan için çok uzun.",
  P2001: "Kayıt bulunamadı.",
  P2002: "Bu değere sahip bir kayıt zaten var. Lütfen farklı bir değer girin.",
  P2003:
    "Bu kayıt başka kayıtlarla bağlantılı olduğu için işlem yapılamıyor. Önce bağlı kayıtları kaldırın.",
  P2004: "Veritabanı kuralı ihlal edildi. Lütfen girdiğiniz bilgileri kontrol edin.",
  P2005: "Bir alana geçersiz bir değer girildi.",
  P2006: "Veri biçimi hatalı. Lütfen girdiğiniz bilgileri kontrol edin.",
  P2007: "Veri doğrulanamadı. Zorunlu alanları kontrol edin.",
  P2011: "Zorunlu bir alan boş bırakılamaz.",
  P2012: "Zorunlu bir değer eksik.",
  P2013: "İstekte zorunlu bir bilgi eksik.",
  P2014: "Bağlı kayıt bulunamadı.",
  P2015: "Bağlı kayıt bulunamadı.",
  P2016: "İstek yorumlanamadı.",
  P2017: "Kayıtlar beklendiği gibi bağlı değil.",
  P2018: "Gerekli bağlı kayıtlar bulunamadı.",
  P2019: "Girilen veri bu alan için çok büyük.",
  P2020: "Değer izin verilen aralığın dışında.",
  P2021: "Veritabanı tablosu bulunamadı.",
  P2022: "Veritabanı sütunu bulunamadı.",
  P2023: "Veritabanındaki veriler tutarsız.",
  P2024: "Veritabanı isteği zaman aşımına uğradı. Lütfen tekrar deneyin.",
  P2025: "Güncellenmek veya silinmek istenen kayıt bulunamadı.",
  P2026: "Bu işlem veritabanı tarafından desteklenmiyor.",
  P2027: "İstek işlenirken birden fazla hata oluştu.",
  P2030: "JSON verisi okunamadı.",
  P2031: "İşlem tamamlanamadı.",
  P2033: "Veritabanında sütun türü uyuşmazlığı var.",
};

/**
 * Unique fields users can type, for "… zaten kullanılıyor" messages. Keys
 * are the form field keys (also used by `app/api/(utils)/userConflicts.ts`).
 */
export const UNIQUE_FIELD_MESSAGES: Record<string, string> = {
  username: "Bu kullanıcı adı zaten kullanılıyor.",
  email: "Bu e-posta adresi zaten kullanılıyor.",
  tcId: "Bu TC kimlik numarası zaten kayıtlı.",
  phone: "Bu telefon numarası zaten kayıtlı.",
  title: "Bu başlıkla bir kayıt zaten var.",
  word: "Bu kelime zaten kayıtlı.",
  link: "Bu bağlantı zaten kullanılıyor.",
};

/**
 * The field a unique constraint failed on. MySQL reports either the field
 * list (`["username"]`) or the index name (`User_username_key`).
 */
function duplicateField(target: unknown) {
  const names = (Array.isArray(target) ? target : [target])
    .filter((t): t is string => typeof t === "string")
    .flatMap((t) => t.split("_"));
  return Object.keys(UNIQUE_FIELD_MESSAGES).find((field) =>
    names.includes(field),
  );
}

export function extractPrismaErrMsg(error: any) {
  let userMessage = GENERIC;
  /** P2002 only: the form field whose value is taken, if known. */
  let field: string | undefined;
  const technicalMessage = error?.message || "No additional details available.";

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") field = duplicateField(error.meta?.target);
    userMessage =
      (field && UNIQUE_FIELD_MESSAGES[field]) ||
      MESSAGES[error.code] ||
      `Veritabanı hatası oluştu (kod: ${error.code}). Lütfen tekrar deneyin.`;
  } else if (error instanceof Prisma.PrismaClientValidationError) {
    userMessage = "Geçersiz veri gönderildi. Lütfen girdiğiniz bilgileri kontrol edin.";
  } else if (error instanceof Prisma.PrismaClientRustPanicError) {
    userMessage = "Ciddi bir veritabanı hatası oluştu. Lütfen daha sonra tekrar deneyin.";
  } else if (error instanceof Prisma.PrismaClientUnknownRequestError) {
    userMessage = "İstek işlenirken bilinmeyen bir hata oluştu.";
  }

  return {
    userMessage,
    technicalMessage,
    field,
  };
}
