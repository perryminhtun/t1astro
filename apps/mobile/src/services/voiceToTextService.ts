/**
 * Pluggable voice-to-text abstraction for AstrologerChatScreen.
 *
 * - Web / Expo web: always mock (Web Speech optional later).
 * - Native: tries @react-native-voice/voice when present; otherwise mock.
 * Transcripts are NEVER auto-sent — callers put text into the composer draft.
 */

import { Platform } from "react-native";

import type { UiLocale } from "@/i18n/strings";

/** BCP-47 tags used by speech recognizers. */
export type SpeechLocaleTag = "my-MM" | "en-US" | "zh-CN";

export type VoicePermissionState = "granted" | "denied" | "undetermined";

export type VoiceSessionErrorCode =
  | "permission_denied"
  | "speech_error"
  | "network_error"
  | "unavailable"
  | "unknown";

export type VoicePartialResult = {
  transcript: string;
  isFinal: boolean;
};

export type VoiceToTextHandlers = {
  onPartial?: (result: VoicePartialResult) => void;
  onError?: (code: VoiceSessionErrorCode, message: string) => void;
  onEnd?: () => void;
};

export type VoiceToTextEngine = {
  readonly id: "mock" | "react-native-voice";
  isAvailable(): boolean;
  getPermissionState(): Promise<VoicePermissionState>;
  requestPermission(): Promise<VoicePermissionState>;
  start(locale: SpeechLocaleTag, handlers: VoiceToTextHandlers): Promise<void>;
  stop(): Promise<void>;
  cancel(): Promise<void>;
};

const MOCK_PHRASES: Record<SpeechLocaleTag, string[]> = {
  "my-MM": [
    "ဒီအပတ် reading ကို ပို့ပေးပါ",
    "ယတြာ အတွက် ဖြူရောင် အဝတ် ဝတ်ဆင်ပါ",
    "ကြာသပတေးနေ့ ညနေ booking အတည်ပြုပါသည်",
  ],
  "en-US": [
    "Please send this week's reading",
    "For the remedy, wear white on Wednesday",
    "Your Thursday afternoon booking is confirmed",
  ],
  "zh-CN": [
    "请发送本周运势解读",
    "化解建议：周三穿白色衣物",
    "您周四下午的预约已确认",
  ],
};

/** Map app UI locale → speech recognizer locale. */
export function speechLocaleFromApp(locale: UiLocale): SpeechLocaleTag {
  switch (locale) {
    case "en":
      return "en-US";
    case "zh":
      return "zh-CN";
    case "my":
    default:
      return "my-MM";
  }
}

export function appLocaleFromSpeech(tag: SpeechLocaleTag): UiLocale {
  switch (tag) {
    case "en-US":
      return "en";
    case "zh-CN":
      return "zh";
    case "my-MM":
    default:
      return "my";
  }
}

export const SPEECH_LOCALE_OPTIONS: {
  tag: SpeechLocaleTag;
  app: UiLocale;
  labelKey: "speechLangMy" | "speechLangEn" | "speechLangZh";
}[] = [
  { tag: "my-MM", app: "my", labelKey: "speechLangMy" },
  { tag: "en-US", app: "en", labelKey: "speechLangEn" },
  { tag: "zh-CN", app: "zh", labelKey: "speechLangZh" },
];

function createMockEngine(): VoiceToTextEngine {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let partialTimer: ReturnType<typeof setTimeout> | null = null;
  let handlers: VoiceToTextHandlers | null = null;
  let permission: VoicePermissionState = "granted";

  return {
    id: "mock",
    isAvailable() {
      return true;
    },
    async getPermissionState() {
      return permission;
    },
    async requestPermission() {
      permission = "granted";
      return permission;
    },
    async start(locale, nextHandlers) {
      if (permission === "denied") {
        nextHandlers.onError?.(
          "permission_denied",
          "Microphone permission denied",
        );
        return;
      }
      handlers = nextHandlers;
      const phrases = MOCK_PHRASES[locale];
      const pick = phrases[Math.floor(Math.random() * phrases.length)] ?? "";
      // Simulate partial → final without auto-send.
      partialTimer = setTimeout(() => {
        handlers?.onPartial?.({
          transcript: pick.slice(0, Math.max(4, Math.floor(pick.length / 2))),
          isFinal: false,
        });
      }, 400);
      timer = setTimeout(() => {
        handlers?.onPartial?.({ transcript: pick, isFinal: true });
        handlers?.onEnd?.();
        handlers = null;
      }, 1400);
    },
    async stop() {
      if (partialTimer) clearTimeout(partialTimer);
      if (timer) clearTimeout(timer);
      partialTimer = null;
      timer = null;
      handlers?.onEnd?.();
      handlers = null;
    },
    async cancel() {
      if (partialTimer) clearTimeout(partialTimer);
      if (timer) clearTimeout(timer);
      partialTimer = null;
      timer = null;
      handlers = null;
    },
  };
}

type NativeVoiceModule = {
  start: (locale: string) => Promise<void>;
  stop: () => Promise<void>;
  cancel: () => Promise<void>;
  destroy: () => Promise<void>;
  removeAllListeners: () => void;
  isAvailable: () => Promise<number | boolean>;
  onSpeechPartialResults?: (e: { value?: string[] }) => void;
  onSpeechResults?: (e: { value?: string[] }) => void;
  onSpeechError?: (e: { error?: { message?: string; code?: string } }) => void;
  onSpeechEnd?: () => void;
};

function tryLoadNativeVoice(): NativeVoiceModule | null {
  if (Platform.OS === "web") return null;
  try {
    // Optional peer — absent in web/dev typecheck; dynamic require keeps builds green.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require("@react-native-voice/voice") as {
      default?: NativeVoiceModule;
    } & NativeVoiceModule;
    return mod.default ?? mod;
  } catch {
    return null;
  }
}

function createNativeEngine(Voice: NativeVoiceModule): VoiceToTextEngine {
  let active = false;

  return {
    id: "react-native-voice",
    isAvailable() {
      return true;
    },
    async getPermissionState() {
      // Voice does not expose a portable permission API; treat start errors as denied.
      return "undetermined";
    },
    async requestPermission() {
      return "undetermined";
    },
    async start(locale, handlers) {
      if (active) {
        await Voice.cancel().catch(() => undefined);
      }
      active = true;
      Voice.onSpeechPartialResults = (e) => {
        const text = e.value?.[0];
        if (text) handlers.onPartial?.({ transcript: text, isFinal: false });
      };
      Voice.onSpeechResults = (e) => {
        const text = e.value?.[0];
        if (text) handlers.onPartial?.({ transcript: text, isFinal: true });
      };
      Voice.onSpeechError = (e) => {
        const msg = e.error?.message ?? "speech error";
        const code =
          /network/i.test(msg) || e.error?.code === "network"
            ? "network_error"
            : /permission|denied|not.?authorized/i.test(msg)
              ? "permission_denied"
              : "speech_error";
        handlers.onError?.(code, msg);
        active = false;
      };
      Voice.onSpeechEnd = () => {
        active = false;
        handlers.onEnd?.();
      };
      try {
        await Voice.start(locale);
      } catch (err) {
        active = false;
        const msg = err instanceof Error ? err.message : String(err);
        const code = /permission|denied/i.test(msg)
          ? "permission_denied"
          : "unavailable";
        handlers.onError?.(code, msg);
      }
    },
    async stop() {
      if (!active) return;
      try {
        await Voice.stop();
      } finally {
        active = false;
      }
    },
    async cancel() {
      try {
        await Voice.cancel();
      } finally {
        active = false;
        Voice.removeAllListeners();
      }
    },
  };
}

let cached: VoiceToTextEngine | null = null;

/**
 * Resolve the active engine. Prefer native Voice when the module loads;
 * otherwise mock (web + Expo Go without the native module).
 */
export function getVoiceToTextEngine(): VoiceToTextEngine {
  if (cached) return cached;
  const native = tryLoadNativeVoice();
  cached = native ? createNativeEngine(native) : createMockEngine();
  return cached;
}

/** Test / Storybook: force the mock engine. */
export function resetVoiceToTextEngineForTests(engine?: VoiceToTextEngine) {
  cached = engine ?? null;
}

export function createMockVoiceEngineForTests(): VoiceToTextEngine {
  return createMockEngine();
}
