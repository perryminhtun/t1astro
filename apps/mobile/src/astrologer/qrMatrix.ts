/**
 * QR module grid for display and PNG export.
 * Uses the encoder core so web and native share the same matrix.
 */

import QRCode from "qrcode";

export type QrMatrix = {
  size: number;
  /** Row-major dark modules. */
  dark: boolean[];
};

export function buildQrMatrix(value: string): QrMatrix {
  const qr = QRCode.create(value, { errorCorrectionLevel: "M" });
  const size = qr.modules.size;
  const dark: boolean[] = [];
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      dark.push(Boolean(qr.modules.get(x, y)));
    }
  }
  return { size, dark };
}

export function isQrModuleDark(matrix: QrMatrix, x: number, y: number): boolean {
  return matrix.dark[y * matrix.size + x] === true;
}
