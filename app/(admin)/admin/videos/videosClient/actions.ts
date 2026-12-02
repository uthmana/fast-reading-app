"use server";

import { prisma } from "@/prisma/prisma";
import { revalidatePath } from "next/cache";
import { requireAuth } from "@/app/(auth)/api/auth/apiAuth";
import {
  parseYoutubeId,
  VIDEO_DESCRIPTION_MAX,
} from "../../(utils)/helpers/youtube";
import { VIDEO_LOCKED_MENU_LINKS } from "@/app/(ogrenci)/ogrenci/(utils)/helpers/menuVideos";

type UpdateMenuVideoInput = {
  id: string;
  youtubeId: string;
  description: string;
};

type UpdateMenuVideoResult =
  | { success: true; message: string; youtubeId: string; description: string }
  | { success: false; message: string };

export async function updateMenuVideo({
  id,
  youtubeId,
  description,
}: UpdateMenuVideoInput): Promise<UpdateMenuVideoResult> {
  // Menu items are global: only ADMIN may change them. Middleware lets
  // SUBSCRIBER/TEACHER into /admin, so the action must check on its own.
  const auth = await requireAuth(["ADMIN"]);
  if (auth.error) return { success: false, message: "Yetkisiz erişim." };

  if (typeof id !== "string" || !id) {
    return { success: false, message: "Geçersiz kayıt." };
  }

  const parsedId = parseYoutubeId(String(youtubeId ?? ""));
  if (parsedId === null) {
    return {
      success: false,
      message: "Geçerli bir YouTube bağlantısı veya video ID girin.",
    };
  }

  const cleanDescription = String(description ?? "").trim();
  if (cleanDescription.length > VIDEO_DESCRIPTION_MAX) {
    return {
      success: false,
      message: `Açıklama en fazla ${VIDEO_DESCRIPTION_MAX} karakter olabilir.`,
    };
  }

  try {
    const menuItem = await prisma.menuItem.findUnique({
      where: { id },
      select: { link: true },
    });
    if (!menuItem) return { success: false, message: "Kayıt bulunamadı." };
    if (VIDEO_LOCKED_MENU_LINKS.includes(menuItem.link)) {
      return {
        success: false,
        message: "Bu bölümün videosu düzenlenemez.",
      };
    }

    await prisma.menuItem.update({
      where: { id },
      data: { youtubeId: parsedId, description: cleanDescription },
    });

    revalidatePath("/admin/videos");

    return {
      success: true,
      message: "Video bilgileri güncellendi.",
      youtubeId: parsedId,
      description: cleanDescription,
    };
  } catch (error) {
    console.error("Failed to update menu video:", error);

    return {
      success: false,
      message: "Video bilgileri güncellenemedi.",
    };
  }
}
