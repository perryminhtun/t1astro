/**
 * Tiny visit-source note for public profile opens.
 * Records `src` (e.g. qr) in memory only — not a full analytics system.
 */

export type PublicProfileVisit = {
  publicSlug: string;
  src: string | null;
  at: string;
};

let lastVisit: PublicProfileVisit | null = null;
const visits: PublicProfileVisit[] = [];

export function recordPublicProfileVisit(
  publicSlug: string,
  src: string | null | undefined,
): PublicProfileVisit {
  const visit: PublicProfileVisit = {
    publicSlug,
    src: src?.trim() ? src.trim() : null,
    at: new Date().toISOString(),
  };
  lastVisit = visit;
  visits.push(visit);
  return visit;
}

export function getLastPublicProfileVisit(): PublicProfileVisit | null {
  return lastVisit;
}

export function listPublicProfileVisits(): PublicProfileVisit[] {
  return [...visits];
}

export function resetPublicProfileVisits(): void {
  lastVisit = null;
  visits.length = 0;
}
