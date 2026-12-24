import { MAX_PAYMENT_SLIP_BYTES } from "@t1astro/shared";

export type PaymentSlip = {
  mimeType: "image/jpeg" | "image/png" | "image/webp";
  base64: string;
  previewUri: string;
  fileName: string;
};

export type SlipPrepareError =
  | "payment_slip_required"
  | "payment_slip_invalid"
  | "payment_slip_too_large";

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

export function stripSlipBase64(value: string): string {
  const trimmed = value.trim();
  const comma = trimmed.indexOf(",");
  const raw =
    trimmed.startsWith("data:") && comma >= 0
      ? trimmed.slice(comma + 1)
      : trimmed;
  return raw.replace(/\s+/g, "");
}

export function decodedSlipBytes(base64: string): number {
  const clean = stripSlipBase64(base64);
  if (!clean) return 0;
  const padding = clean.endsWith("==") ? 2 : clean.endsWith("=") ? 1 : 0;
  return Math.max(0, Math.floor((clean.length * 3) / 4) - padding);
}

export function slipFitsApiLimit(base64: string): boolean {
  const bytes = decodedSlipBytes(base64);
  return bytes > 0 && bytes <= MAX_PAYMENT_SLIP_BYTES;
}
