export type PaymentSlip = {
  mimeType: "image/jpeg" | "image/png" | "image/webp";
  base64: string;
  previewUri: string;
  fileName: string;
};

const MIME_BY_EXT: Record<string, PaymentSlip["mimeType"]> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export function mimeFromName(name: string): PaymentSlip["mimeType"] | null {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  return MIME_BY_EXT[ext] ?? null;
}

export function normalizeSlipMime(
  mime: string | null | undefined,
  fileName: string,
): PaymentSlip["mimeType"] | null {
  if (mime === "image/jpeg" || mime === "image/png" || mime === "image/webp") {
    return mime;
  }
  if (mime === "image/jpg") return "image/jpeg";
  return mimeFromName(fileName);
}
