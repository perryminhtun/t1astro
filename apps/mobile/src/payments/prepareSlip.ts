import * as ImageManipulator from "expo-image-manipulator";

import {
  decodedSlipBytes,
  normalizeSlipMime,
  slipFitsApiLimit,
  stripSlipBase64,
  type PaymentSlip,
  type SlipPrepareError,
} from "@/payments/slip";

const COMPRESS_STEPS: Array<{ width: number; compress: number }> = [
  { width: 1600, compress: 0.7 },
  { width: 1280, compress: 0.6 },
  { width: 1080, compress: 0.5 },
  { width: 960, compress: 0.4 },
  { width: 800, compress: 0.35 },
];

export type PreparedSlipResult =
  | { ok: true; slip: PaymentSlip }
  | { ok: false; error: SlipPrepareError };

export async function preparePaymentSlip(asset: {
  uri?: string | null;
  base64?: string | null;
  mimeType?: string | null;
  fileName?: string | null;
}): Promise<PreparedSlipResult> {
  const fileName = asset.fileName?.trim() || "payment-slip.jpg";
  const mimeType = normalizeSlipMime(asset.mimeType, fileName);
  const originalBase64 = asset.base64 ? stripSlipBase64(asset.base64) : "";

  if (mimeType && originalBase64 && slipFitsApiLimit(originalBase64)) {
    return {
      ok: true,
      slip: {
        mimeType,
        base64: originalBase64,
        previewUri: asset.uri || `data:${mimeType};base64,${originalBase64}`,
        fileName,
      },
    };
  }

  if (!asset.uri) {
    if (!originalBase64) return { ok: false, error: "payment_slip_required" };
    if (!mimeType) return { ok: false, error: "payment_slip_invalid" };
    return { ok: false, error: "payment_slip_too_large" };
  }

  try {
    for (const step of COMPRESS_STEPS) {
      const result = await ImageManipulator.manipulateAsync(
        asset.uri,
        [{ resize: { width: step.width } }],
        {
          compress: step.compress,
          format: ImageManipulator.SaveFormat.JPEG,
          base64: true,
        },
      );
      const base64 = result.base64 ? stripSlipBase64(result.base64) : "";
      if (base64 && slipFitsApiLimit(base64)) {
        return {
          ok: true,
          slip: {
            mimeType: "image/jpeg",
            base64,
            previewUri: result.uri || asset.uri,
            fileName: fileName.replace(/\.[^.]+$/, "") + ".jpg",
          },
        };
      }
    }
  } catch {
    if (originalBase64 && decodedSlipBytes(originalBase64) > 0) {
      return { ok: false, error: "payment_slip_too_large" };
    }
    return { ok: false, error: "payment_slip_invalid" };
  }

  if (!mimeType && !originalBase64) {
    return { ok: false, error: "payment_slip_invalid" };
  }
  return { ok: false, error: "payment_slip_too_large" };
}
