export const IMAGEKIT_URL_ENDPOINT = (
  process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT || "https://ik.imagekit.io/vcnui50e1l"
).replace(/\/+$/, "");

/**
 * Convertit un chemin d'image local ("/images/...") vers son URL CDN ImageKit.
 * Laisse intactes les URLs déjà absolues (http/https/data/blob).
 */
export function toImageKitUrl(src: string): string {
  if (!src) return src;
  const trimmed = src.trim();
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }
  if (trimmed.startsWith("/images/")) {
    return `${IMAGEKIT_URL_ENDPOINT}${trimmed}`;
  }
  return trimmed;
}
