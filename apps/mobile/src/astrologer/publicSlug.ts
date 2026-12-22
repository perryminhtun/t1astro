/**
 * Public astrologer handles for QR / share links.
 * Assigned only when status becomes approved.
 */

export const PUBLIC_ASTRO_ORIGIN = "https://astro.t1system.uk";

const SLUG_MAX = 48;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Latin slug from a display name. Empty / non-latin names fall back to `astrologer`. */
export function slugifyDisplayName(displayName: string): string {
  const ascii = displayName
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, SLUG_MAX)
    .replace(/-+$/g, "");
  return ascii || "astrologer";
}

export function isPublicSlug(value: string): boolean {
  return (
    value.length > 0 &&
    value.length <= 80 &&
    SLUG_PATTERN.test(value)
  );
}

/**
 * Unique slug: `saya-min-htet`, then `saya-min-htet-2`, `-3`, …
 */
export function allocatePublicSlug(
  displayName: string,
  taken: Iterable<string>,
): string {
  const used = new Set(
    Array.from(taken, (s) => s.trim().toLowerCase()).filter(Boolean),
  );
  const base = slugifyDisplayName(displayName);
  if (!used.has(base)) return base;
  let n = 2;
  while (used.has(`${base}-${n}`)) n += 1;
  return `${base}-${n}`;
}

/** Canonical QR / share URL. Host is specified even though it is not live yet. */
export function astrologerQrUrl(publicSlug: string): string {
  return `${PUBLIC_ASTRO_ORIGIN}/a/${publicSlug}?src=qr`;
}

/** In-app path that opens the public profile. */
export function astrologerPublicPath(publicSlug: string): string {
  return `/a/${publicSlug}`;
}

/** QR tools render only for approved astrologers that already have a slug. */
export function canShowAstrologerQr(
  status: string | null | undefined,
  publicSlug: string | null | undefined,
): boolean {
  return status === "approved" && Boolean(publicSlug && isPublicSlug(publicSlug));
}
