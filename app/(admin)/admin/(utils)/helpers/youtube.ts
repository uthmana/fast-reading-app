const ID_PATTERN = /^[\w-]{11}$/;

/**
 * Pulls the 11-character video id out of a YouTube link or a bare id.
 * Accepts watch?v=, youtu.be/, /embed/, /shorts/ and /live/ links.
 * Returns "" for empty input (no video) and null when it isn't a valid id.
 */
export const parseYoutubeId = (input: string): string | null => {
  const value = input.trim();
  if (!value) return "";
  if (ID_PATTERN.test(value)) return value;

  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^(www\.|m\.)/, "");
  let id: string | null = null;

  if (host === "youtu.be") {
    id = url.pathname.split("/")[1] ?? null;
  } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    id =
      url.searchParams.get("v") ??
      url.pathname.match(/^\/(?:embed|shorts|live|v)\/([^/?#]+)/)?.[1] ??
      null;
  }

  return id && ID_PATTERN.test(id) ? id : null;
};

export const youtubeThumbnail = (id: string) =>
  `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

export const VIDEO_DESCRIPTION_MAX = 1000;
