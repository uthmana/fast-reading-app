/**
 * Menu sections whose intro video isn't shown anywhere in the student portal
 * (Dersler, Okuma-Anlama Testleri). They're left out of the video lists here
 * and can't be edited from admin/videos. Matched on the unique link.
 */
export const VIDEO_LOCKED_MENU_LINKS = [
  "/ogrenci/dersler",
  "/ogrenci/okuma-anlama-testleri",
];

/** True when a menu section has an intro video students should see. */
export const hasMenuVideo = (item: {
  link: string;
  youtubeId?: string | null;
}) => Boolean(item.youtubeId) && !VIDEO_LOCKED_MENU_LINKS.includes(item.link);
