/**
 * Astrologer Mode mock service.
 * Returns ONLY own bookings, assigned clients, messages, and payouts.
 * Never investor financials, opex, or other astrologers' private data.
 */

import {
  buildDashboardBundle,
  CHAT_MESSAGES,
  PENDING_APPLICATION,
  SUSPENDED_NOTICE,
} from "@/astrologer/fixtures";
import type {
  AstrologerDashboardBundle,
  AstrologerReadingNote,
  ChatMessage,
  ReadingPeriod,
} from "@/astrologer/types";

const LATENCY_MS = 280;

function delay(ms = LATENCY_MS): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** In-memory reading edits for the session (mock). */
const readingStore = new Map<string, AstrologerReadingNote>();

function seedReadings(bundle: AstrologerDashboardBundle) {
  if (readingStore.size === 0) {
    for (const r of bundle.readings) {
      readingStore.set(r.id, { ...r });
    }
  }
}

export async function fetchAstrologerDashboard(
  astrologerUserId: string,
): Promise<AstrologerDashboardBundle> {
  await delay();
  const bundle = buildDashboardBundle(astrologerUserId);
  if (!bundle) {
    // Own-scope empty: caller shows empty state, not peer data.
    throw new Error("NO_OWN_DATA");
  }
  seedReadings(bundle);
  return {
    ...bundle,
    readings: Array.from(readingStore.values()),
  };
}

export async function fetchChatMessages(
  astrologerUserId: string,
  threadId: string,
): Promise<ChatMessage[]> {
  await delay(180);
  const bundle = buildDashboardBundle(astrologerUserId);
  if (!bundle) {
    throw new Error("FORBIDDEN");
  }
  const ownsThread = bundle.bookings.some(
    (b) => b.chatThreadId === threadId && b.status === "confirmed",
  );
  if (!ownsThread) {
    throw new Error("FORBIDDEN");
  }
  return [...(CHAT_MESSAGES[threadId] ?? [])];
}

export async function sendChatMessage(
  astrologerUserId: string,
  threadId: string,
  body: string,
): Promise<ChatMessage> {
  await delay(120);
  const bundle = buildDashboardBundle(astrologerUserId);
  if (!bundle) throw new Error("FORBIDDEN");
  const ownsThread = bundle.bookings.some(
    (b) => b.chatThreadId === threadId && b.status === "confirmed",
  );
  if (!ownsThread) throw new Error("FORBIDDEN");

  const msg: ChatMessage = {
    id: `m-${Date.now()}`,
    threadId,
    sender: "astrologer",
    body: body.trim(),
    sentAt: new Date().toISOString(),
  };
  const list = CHAT_MESSAGES[threadId] ?? (CHAT_MESSAGES[threadId] = []);
  list.push(msg);
  return msg;
}

export type ReadingDraft = {
  id?: string;
  clientId: string;
  clientName: string;
  period: ReadingPeriod;
  notes: string;
  remedies: string;
  warnings: string;
  dos: string;
  donts: string;
  send?: boolean;
};

export async function upsertReadingNote(
  astrologerUserId: string,
  draft: ReadingDraft,
): Promise<AstrologerReadingNote> {
  await delay(200);
  const bundle = buildDashboardBundle(astrologerUserId);
  if (!bundle) throw new Error("FORBIDDEN");
  const ownsClient = bundle.clients.some((c) => c.id === draft.clientId);
  if (!ownsClient) throw new Error("FORBIDDEN");

  const now = new Date().toISOString();
  const id = draft.id ?? `rd-${Date.now()}`;
  const existing = readingStore.get(id);
  const next: AstrologerReadingNote = {
    id,
    clientId: draft.clientId,
    clientName: draft.clientName,
    period: draft.period,
    notes: draft.notes,
    remedies: draft.remedies,
    warnings: draft.warnings,
    dos: draft.dos,
    donts: draft.donts,
    updatedAt: now,
    sentAt: draft.send ? now : (existing?.sentAt ?? null),
  };
  readingStore.set(id, next);
  return next;
}

export function getPendingApplicationSnapshot() {
  return PENDING_APPLICATION;
}

export function getSuspendedNotice() {
  return SUSPENDED_NOTICE;
}

/** Net payout from gross consultation fee and commission bp. */
export function netPayoutMmk(feeMmk: number, commissionBp: number): number {
  return Math.round(feeMmk * (1 - commissionBp / 10000));
}
