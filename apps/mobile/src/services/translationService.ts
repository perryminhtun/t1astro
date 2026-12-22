/**
 * Chat translation abstraction for AstrologerChatScreen.
 *
 * Live path: when EXPO_PUBLIC_TRANSLATION_API_KEY is set, POST to
 * EXPO_PUBLIC_TRANSLATION_API_URL with TRANSLATION_SYSTEM_INSTRUCTION.
 * No key is committed or invented. If the key or URL is missing, a local
 * stub translator runs and the UI must say so.
 *
 * Translation never sends a chat message — callers keep a preview until Send.
 */

export type TranslationLang = "my" | "en" | "zh-CN";

export const TRANSLATION_LANGS: readonly TranslationLang[] = [
  "my",
  "en",
  "zh-CN",
] as const;

/** Myanmar astrology terms that must stay natural in translations. */
export const MYANMAR_ASTROLOGY_TERMS = [
  "မွေးနံ",
  "ယတြာ",
  "ဇာတာခွင်",
  "ဒသာ",
  "မဟာဘုတ်",
  "ရာဟု",
  "ကိန်း",
] as const;

export const TRANSLATION_SYSTEM_INSTRUCTION = [
  "You translate Myanmar astrology consultation chat.",
  "Keep Myanmar astrology terms natural and untranslated or lightly glossed:",
  MYANMAR_ASTROLOGY_TERMS.join(", ") + ",",
  "and similar terms (နက္ခတ်, ဂြိုဟ်, လင်္ကာ).",
  "Do not replace ယတြာ with a generic 'luck ritual' if the source used ယတြာ.",
  "Preserve names, dates, and booking facts. Return only the translated text.",
].join(" ");

export type TranslateRequest = {
  text: string;
  sourceLang: TranslationLang;
  targetLang: TranslationLang;
};

export type TranslateResult = {
  originalText: string;
  originalLang: TranslationLang;
  translatedText: string;
  translatedLang: TranslationLang;
  provider: "live" | "stub";
  systemInstruction: string;
};

export type TranslationEnv = {
  apiKey?: string | null;
  apiUrl?: string | null;
};

function readProcessEnv(): TranslationEnv {
  const env = (
    typeof process !== "undefined" && process.env ? process.env : {}
  ) as Record<string, string | undefined>;
  return {
    apiKey: env.EXPO_PUBLIC_TRANSLATION_API_KEY ?? env.TRANSLATION_API_KEY ?? "",
    apiUrl: env.EXPO_PUBLIC_TRANSLATION_API_URL ?? env.TRANSLATION_API_URL ?? "",
  };
}

export function hasLiveTranslationConfig(
  env: TranslationEnv = readProcessEnv(),
): boolean {
  return Boolean(env.apiKey?.trim() && env.apiUrl?.trim());
}

export function translationProviderId(
  env: TranslationEnv = readProcessEnv(),
): "live" | "stub" {
  return hasLiveTranslationConfig(env) ? "live" : "stub";
}

/** Map app / client language codes onto translation targets. */
export function translationLangFromClient(
  lang: string | null | undefined,
): TranslationLang {
  const raw = (lang ?? "my").trim().toLowerCase();
  if (raw === "en" || raw === "en-us") return "en";
  if (raw === "zh" || raw === "zh-cn" || raw === "zh-hans") return "zh-CN";
  return "my";
}

const STUB_PHRASES: Record<string, Partial<Record<TranslationLang, string>>> = {
  "ဒီအပတ် reading ကို ပို့ပေးပါ": {
    en: "Please send this week's reading",
    "zh-CN": "请发送本周运势解读",
    my: "ဒီအပတ် reading ကို ပို့ပေးပါ",
  },
  "ယတြာ အတွက် ဖြူရောင် အဝတ် ဝတ်ဆင်ပါ": {
    en: "For ယတြာ, wear white clothing",
    "zh-CN": "ယတြာ：请穿白色衣物",
    my: "ယတြာ အတွက် ဖြူရောင် အဝတ် ဝတ်ဆင်ပါ",
  },
  "ကြာသပတေးနေ့ ညနေ booking အတည်ပြုပါသည်": {
    en: "Your Thursday afternoon booking is confirmed",
    "zh-CN": "您周四下午的预约已确认",
    my: "ကြာသပတေးနေ့ ညနေ booking အတည်ပြုပါသည်",
  },
  "ပို့ပြီးပါပြီ — ယတြာလည်း ဖတ်ကြည့်ပါ။": {
    en: "Already sent — please also read the ယတြာ.",
    "zh-CN": "已发送——请一并阅读ယတြာ。",
    my: "ပို့ပြီးပါပြီ — ယတြာလည်း ဖတ်ကြည့်ပါ။",
  },
};

function preserveAstrologyTerms(source: string, translated: string): string {
  let out = translated;
  for (const term of MYANMAR_ASTROLOGY_TERMS) {
    if (source.includes(term) && !out.includes(term)) {
      out = `${out} (${term})`;
    }
  }
  return out;
}

/** Deterministic local translator used when no live API key/URL is configured. */
export function stubTranslate(
  text: string,
  sourceLang: TranslationLang,
  targetLang: TranslationLang,
): string {
  const trimmed = text.trim();
  if (!trimmed) return "";
  if (sourceLang === targetLang) return trimmed;

  const mapped = STUB_PHRASES[trimmed]?.[targetLang];
  if (mapped) return preserveAstrologyTerms(trimmed, mapped);

  const prefix =
    targetLang === "en"
      ? "[stub en] "
      : targetLang === "zh-CN"
        ? "[stub zh-CN] "
        : "[stub my] ";
  return preserveAstrologyTerms(trimmed, `${prefix}${trimmed}`);
}

async function liveTranslate(
  req: TranslateRequest,
  env: TranslationEnv,
): Promise<string> {
  const url = env.apiUrl!.trim();
  const key = env.apiKey!.trim();
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      text: req.text,
      sourceLang: req.sourceLang,
      targetLang: req.targetLang,
      systemInstruction: TRANSLATION_SYSTEM_INSTRUCTION,
    }),
  });
  if (!response.ok) {
    throw new Error(`TRANSLATE_HTTP_${response.status}`);
  }
  const data = (await response.json()) as {
    translatedText?: string;
    translation?: string;
  };
  const translated = (data.translatedText ?? data.translation ?? "").trim();
  if (!translated) throw new Error("TRANSLATE_EMPTY");
  return preserveAstrologyTerms(req.text, translated);
}

/**
 * Translate composer text. Does not send chat. Callers must preview both
 * original and translation, then wait for an explicit Send.
 */
export async function translateChatText(
  req: TranslateRequest,
  env: TranslationEnv = readProcessEnv(),
): Promise<TranslateResult> {
  const originalText = req.text.trim();
  const base = {
    originalText,
    originalLang: req.sourceLang,
    translatedLang: req.targetLang,
    systemInstruction: TRANSLATION_SYSTEM_INSTRUCTION,
  };

  if (!originalText) {
    return {
      ...base,
      translatedText: "",
      provider: translationProviderId(env),
    };
  }

  if (hasLiveTranslationConfig(env)) {
    const translatedText = await liveTranslate(
      { ...req, text: originalText },
      env,
    );
    return { ...base, translatedText, provider: "live" };
  }

  return {
    ...base,
    translatedText: stubTranslate(
      originalText,
      req.sourceLang,
      req.targetLang,
    ),
    provider: "stub",
  };
}
