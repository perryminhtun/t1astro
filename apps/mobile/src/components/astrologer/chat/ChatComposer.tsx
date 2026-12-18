import { useCallback, useEffect, useRef, useState } from "react";
import {
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import type { UiLocale } from "@/i18n/strings";
import {
  SPEECH_LOCALE_OPTIONS,
  getVoiceToTextEngine,
  speechLocaleFromApp,
  type SpeechLocaleTag,
  type VoiceSessionErrorCode,
} from "@/services/voiceToTextService";
import { colors } from "@/theme/colors";

import { ListeningIndicator } from "./ListeningIndicator";

type Copy = {
  placeholder: string;
  send: string;
  micStart: string;
  micStop: string;
  listening: string;
  speechLangMy: string;
  speechLangEn: string;
  speechLangZh: string;
  micPermissionDenied: string;
  openSettings: string;
  useTypingFallback: string;
  speechErrorKeepDraft: string;
  networkErrorKeepDraft: string;
};

type Props = {
  draft: string;
  onChangeDraft: (value: string) => void;
  onSend: () => void;
  sending: boolean;
  locale: UiLocale;
  copy: Copy;
};

function speechLabel(
  tag: SpeechLocaleTag,
  copy: Copy,
): string {
  switch (tag) {
    case "en-US":
      return copy.speechLangEn;
    case "zh-CN":
      return copy.speechLangZh;
    case "my-MM":
    default:
      return copy.speechLangMy;
  }
}

/**
 * Composer with mic start/stop, speech language chips, and Send.
 * Voice transcript lands in draft only — never auto-sends.
 */
export function ChatComposer({
  draft,
  onChangeDraft,
  onSend,
  sending,
  locale,
  copy,
}: Props) {
  const [speechLocale, setSpeechLocale] = useState<SpeechLocaleTag>(() =>
    speechLocaleFromApp(locale),
  );
  const [listening, setListening] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [banner, setBanner] = useState<{
    kind: "permission" | "speech" | "network";
    message: string;
  } | null>(null);

  const draftAtStartRef = useRef("");
  const listeningRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Keep speech locale in sync when app language changes (user can still override).
  useEffect(() => {
    setSpeechLocale(speechLocaleFromApp(locale));
  }, [locale]);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const stopListening = useCallback(async () => {
    clearTimer();
    listeningRef.current = false;
    setListening(false);
    setElapsedSec(0);
    await getVoiceToTextEngine().stop().catch(() => undefined);
  }, [clearTimer]);

  useEffect(() => {
    return () => {
      clearTimer();
      void getVoiceToTextEngine().cancel().catch(() => undefined);
    };
  }, [clearTimer]);

  const applyTranscript = useCallback(
    (transcript: string, isFinal: boolean) => {
      const base = draftAtStartRef.current.trim();
      const next = base
        ? `${base}${base.endsWith(" ") ? "" : " "}${transcript}`
        : transcript;
      onChangeDraft(next);
      if (isFinal) {
        // Stay in composer — never auto-send.
        void stopListening();
      }
    },
    [onChangeDraft, stopListening],
  );

  const onVoiceError = useCallback(
    (code: VoiceSessionErrorCode, _message: string) => {
      clearTimer();
      listeningRef.current = false;
      setListening(false);
      setElapsedSec(0);
      // Keep whatever is already in the draft.
      if (code === "permission_denied") {
        setBanner({ kind: "permission", message: copy.micPermissionDenied });
      } else if (code === "network_error") {
        setBanner({ kind: "network", message: copy.networkErrorKeepDraft });
      } else {
        setBanner({ kind: "speech", message: copy.speechErrorKeepDraft });
      }
    },
    [clearTimer, copy],
  );

  async function toggleMic() {
    if (listeningRef.current) {
      await stopListening();
      return;
    }

    setBanner(null);
    const engine = getVoiceToTextEngine();
    const perm = await engine.requestPermission();
    if (perm === "denied") {
      setBanner({ kind: "permission", message: copy.micPermissionDenied });
      return;
    }

    draftAtStartRef.current = draft;
    listeningRef.current = true;
    setListening(true);
    setElapsedSec(0);
    clearTimer();
    timerRef.current = setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);

    await engine.start(speechLocale, {
      onPartial: (r) => applyTranscript(r.transcript, r.isFinal),
      onError: onVoiceError,
      onEnd: () => {
        clearTimer();
        listeningRef.current = false;
        setListening(false);
        setElapsedSec(0);
      },
    });
  }

  function openSettings() {
    if (Platform.OS === "web") {
      setBanner({
        kind: "permission",
        message: copy.useTypingFallback,
      });
      return;
    }
    void Linking.openSettings().catch(() => {
      setBanner({
        kind: "permission",
        message: copy.useTypingFallback,
      });
    });
  }

  const canSend = !!draft.trim() && !sending && !listening;

  return (
    <View style={styles.root}>
      <ListeningIndicator
        listening={listening}
        elapsedSec={elapsedSec}
        label={copy.listening}
      />

      <View style={styles.langRow}>
        {SPEECH_LOCALE_OPTIONS.map((opt) => {
          const active = speechLocale === opt.tag;
          return (
            <Pressable
              key={opt.tag}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`speech-locale-${opt.tag}`}
              disabled={listening}
              onPress={() => setSpeechLocale(opt.tag)}
              style={[styles.langChip, active && styles.langChipActive]}
            >
              <Text
                style={[styles.langChipText, active && styles.langChipTextActive]}
              >
                {speechLabel(opt.tag, copy)}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {banner ? (
        <View
          style={[
            styles.banner,
            banner.kind === "permission"
              ? styles.bannerWarn
              : styles.bannerSoft,
          ]}
        >
          <Text style={styles.bannerText}>{banner.message}</Text>
          {banner.kind === "permission" ? (
            <View style={styles.bannerActions}>
              <Pressable
                accessibilityRole="button"
                onPress={openSettings}
                style={styles.bannerBtn}
              >
                <Text style={styles.bannerBtnText}>{copy.openSettings}</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => setBanner(null)}
                style={styles.bannerBtnGhost}
              >
                <Text style={styles.bannerBtnGhostText}>
                  {copy.useTypingFallback}
                </Text>
              </Pressable>
            </View>
          ) : (
            <Pressable
              accessibilityRole="button"
              onPress={() => setBanner(null)}
              style={styles.bannerBtnGhost}
            >
              <Text style={styles.bannerBtnGhostText}>
                {copy.useTypingFallback}
              </Text>
            </Pressable>
          )}
        </View>
      ) : null}

      <View style={styles.composer}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={listening ? copy.micStop : copy.micStart}
          onPress={() => void toggleMic()}
          style={[styles.mic, listening && styles.micActive]}
        >
          <Text style={[styles.micText, listening && styles.micTextActive]}>
            {listening ? "STOP" : "MIC"}
          </Text>
        </Pressable>
        <TextInput
          value={draft}
          onChangeText={onChangeDraft}
          placeholder={copy.placeholder}
          placeholderTextColor={colors.muted}
          style={styles.input}
          editable={!sending}
          multiline
        />
        <Pressable
          accessibilityRole="button"
          disabled={!canSend}
          onPress={onSend}
          style={[styles.send, !canSend && styles.sendDisabled]}
        >
          <Text style={styles.sendText}>{copy.send}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
    paddingTop: 8,
  },
  langRow: {
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  langChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  langChipActive: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  langChipText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.muted,
  },
  langChipTextActive: {
    color: colors.gold,
  },
  banner: {
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 12,
    borderRadius: 10,
    gap: 8,
  },
  bannerWarn: {
    backgroundColor: "#F8EDE8",
    borderWidth: 1,
    borderColor: "#E2B8A8",
  },
  bannerSoft: {
    backgroundColor: "#EEF1F7",
    borderWidth: 1,
    borderColor: colors.border,
  },
  bannerText: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.ink,
    fontWeight: "600",
  },
  bannerActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  bannerBtn: {
    backgroundColor: colors.navy,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  bannerBtnText: {
    color: colors.gold,
    fontWeight: "800",
    fontSize: 12,
  },
  bannerBtnGhost: {
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  bannerBtnGhostText: {
    color: colors.navy,
    fontWeight: "700",
    fontSize: 12,
  },
  composer: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  mic: {
    width: 44,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.canvas,
  },
  micActive: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  micText: {
    fontSize: 11,
    fontWeight: "800",
    color: colors.navy,
    letterSpacing: 0.4,
  },
  micTextActive: {
    color: colors.gold,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 140,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: colors.ink,
    textAlignVertical: "top",
  },
  send: {
    backgroundColor: colors.navy,
    borderRadius: 10,
    paddingHorizontal: 14,
    minHeight: 44,
    justifyContent: "center",
  },
  sendDisabled: {
    opacity: 0.45,
  },
  sendText: {
    color: colors.gold,
    fontWeight: "800",
  },
});
