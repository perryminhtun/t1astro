/**
 * QR PNG / branded card export and clipboard copy.
 * Web uses canvas + download; native falls back to Share when available.
 */

import { Platform, Share } from "react-native";

import { buildQrMatrix, isQrModuleDark } from "@/astrologer/qrMatrix";
import { colors } from "@/theme/colors";

const NAVY = colors.navy;
const GOLD = colors.gold;

type WebCanvas = {
  width: number;
  height: number;
  getContext: (id: "2d") => WebCanvasContext | null;
  toDataURL: (type: string) => string;
};

type WebCanvasContext = {
  fillStyle: string;
  strokeStyle: string;
  lineWidth: number;
  font: string;
  textAlign: string;
  fillRect: (x: number, y: number, w: number, h: number) => void;
  strokeRect: (x: number, y: number, w: number, h: number) => void;
  fillText: (text: string, x: number, y: number) => void;
  drawImage: (
    image: unknown,
    x: number,
    y: number,
    w: number,
    h: number,
  ) => void;
};

type WebDocument = {
  createElement: (tag: string) => WebCanvas & {
    href?: string;
    download?: string;
    rel?: string;
    click?: () => void;
    remove?: () => void;
  };
  body: { appendChild: (node: unknown) => void };
  querySelector: (sel: string) => { src?: string } | null;
};

type WebNavigator = {
  clipboard?: { writeText: (value: string) => Promise<void> };
  share?: (data: { files?: unknown[]; title?: string }) => Promise<void>;
  canShare?: (data: { files?: unknown[] }) => boolean;
};

function webDocument(): WebDocument | null {
  const doc = (globalThis as { document?: WebDocument }).document;
  return doc ?? null;
}

function webNavigator(): WebNavigator | null {
  const nav = (globalThis as { navigator?: WebNavigator }).navigator;
  return nav ?? null;
}

function triggerDownload(dataUrl: string, filename: string) {
  const doc = webDocument();
  if (!doc) return;
  const a = doc.createElement("a");
  a.href = dataUrl;
  a.download = filename;
  a.rel = "noopener";
  doc.body.appendChild(a);
  a.click?.();
  a.remove?.();
}

function drawQr(
  ctx: WebCanvasContext,
  value: string,
  x: number,
  y: number,
  size: number,
  light: string | null,
) {
  const matrix = buildQrMatrix(value);
  const cell = size / matrix.size;
  if (light) {
    ctx.fillStyle = light;
    ctx.fillRect(x, y, size, size);
  }
  ctx.fillStyle = NAVY;
  for (let row = 0; row < matrix.size; row += 1) {
    for (let col = 0; col < matrix.size; col += 1) {
      if (!isQrModuleDark(matrix, col, row)) continue;
      ctx.fillRect(x + col * cell, y + row * cell, cell + 0.35, cell + 0.35);
    }
  }
}

/** QR-only PNG. Default white background; pass transparent=true for alpha. */
export async function downloadQrOnlyPng(opts: {
  value: string;
  filename: string;
  transparent?: boolean;
}): Promise<void> {
  const doc = webDocument();
  if (Platform.OS === "web" && doc) {
    const size = 512;
    const canvas = doc.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("CANVAS");
    if (!opts.transparent) {
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, size, size);
    }
    drawQr(
      ctx,
      opts.value,
      24,
      24,
      size - 48,
      opts.transparent ? null : "#FFFFFF",
    );
    triggerDownload(canvas.toDataURL("image/png"), opts.filename);
    return;
  }
  await Share.share({ message: opts.value, title: opts.filename });
}

async function loadLogo(): Promise<unknown | null> {
  const doc = webDocument();
  if (!doc) return null;
  const ImageCtor = (
    globalThis as {
      Image?: new () => {
        crossOrigin: string;
        src: string;
        onload: (() => void) | null;
        onerror: (() => void) | null;
      };
    }
  ).Image;
  if (!ImageCtor) return null;
  const img = new ImageCtor();
  img.crossOrigin = "anonymous";
  const loaded = new Promise<unknown | null>((resolve) => {
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
  });
  const existing = doc.querySelector(
    'img[alt="T1 Astro"], img[aria-label="T1 Astro"]',
  );
  img.src = existing?.src || "/assets/t1-astro-logo.png";
  return loaded;
}

export async function saveShareCardPng(opts: {
  value: string;
  displayName: string;
  verifiedLabel: string;
  availableOnLabel: string;
  filename: string;
}): Promise<void> {
  const doc = webDocument();
  if (Platform.OS === "web" && doc) {
    const width = 720;
    const height = 960;
    const canvas = doc.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("CANVAS");

    ctx.fillStyle = NAVY;
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 16;
    ctx.strokeRect(18, 18, width - 36, height - 36);

    const logo = await loadLogo();
    if (logo) {
      ctx.drawImage(logo, 56, 56, 96, 96);
    }

    ctx.fillStyle = GOLD;
    ctx.font = "800 28px sans-serif";
    ctx.fillText("T1 ASTRO", 168, 96);
    ctx.fillStyle = "#F4E6C3";
    ctx.font = "600 22px sans-serif";
    ctx.fillText(opts.availableOnLabel, 168, 132);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 40px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(opts.displayName, width / 2, 220);

    ctx.fillStyle = GOLD;
    ctx.font = "800 22px sans-serif";
    ctx.fillText(`✓  ${opts.verifiedLabel}`, width / 2, 264);
    ctx.textAlign = "left";

    const qrSize = 420;
    const qrX = (width - qrSize) / 2;
    const qrY = 320;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(qrX - 16, qrY - 16, qrSize + 32, qrSize + 32);
    drawQr(ctx, opts.value, qrX, qrY, qrSize, "#FFFFFF");

    const dataUrl = canvas.toDataURL("image/png");
    const fileName = opts.filename;
    const nav = webNavigator();
    if (nav?.share && nav.canShare) {
      try {
        const blob = await (await fetch(dataUrl)).blob();
        const FileCtor = (
          globalThis as {
            File?: new (
              parts: unknown[],
              name: string,
              opts: { type: string },
            ) => unknown;
          }
        ).File;
        if (FileCtor) {
          const file = new FileCtor([blob], fileName, { type: "image/png" });
          if (nav.canShare({ files: [file] })) {
            await nav.share({ files: [file], title: opts.displayName });
            return;
          }
        }
      } catch {
        // Fall through to download.
      }
    }
    triggerDownload(dataUrl, fileName);
    return;
  }
  await Share.share({
    message: `${opts.displayName}\n${opts.value}`,
    title: opts.displayName,
  });
}

export async function copyPublicLink(url: string): Promise<void> {
  const nav = webNavigator();
  if (nav?.clipboard?.writeText) {
    await nav.clipboard.writeText(url);
    return;
  }
  await Share.share({ message: url });
}
