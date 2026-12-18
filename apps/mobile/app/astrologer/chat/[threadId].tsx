import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import type { ChatMessage } from "@/astrologer/types";
import { useAuth } from "@/auth/AuthContext";
import { AstroScreenChrome } from "@/components/astrologer/AstroScreenChrome";
import { AstroStateView } from "@/components/astrologer/AstroStateView";
import { useLocale } from "@/i18n/LocaleContext";
import { useAstrologerCopy } from "@/i18n/astrologerStrings";
import {
  fetchChatMessages,
  sendChatMessage,
} from "@/services/astrologerService";
import { colors } from "@/theme/colors";

/** AstrologerChatScreen — confirmed booking threads only (own messages). */
export default function AstrologerChatScreen() {
  const { session } = useAuth();
  const { locale } = useLocale();
  const a = useAstrologerCopy(locale);
  const params = useLocalSearchParams<{
    threadId: string;
    clientName?: string;
  }>();
  const threadId = String(params.threadId ?? "");
  const clientName = String(params.clientName ?? "");
  const userId = session?.user.id ?? "";

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [state, setState] = useState<"loading" | "ready" | "error" | "empty">(
    "loading",
  );
  const [sending, setSending] = useState(false);

  const reload = useCallback(async () => {
    if (!userId || !threadId) return;
    setState("loading");
    try {
      const list = await fetchChatMessages(userId, threadId);
      setMessages(list);
      setState(list.length === 0 ? "empty" : "ready");
    } catch {
      setState("error");
    }
  }, [userId, threadId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  if (session?.user.astrologerStatus !== "approved") {
    return <Redirect href="/astrologer" />;
  }

  async function onSend() {
    const body = draft.trim();
    if (!body || !userId || sending) return;
    setSending(true);
    try {
      const msg = await sendChatMessage(userId, threadId, body);
      setMessages((prev) => [...prev, msg]);
      setDraft("");
      setState("ready");
    } catch {
      setState("error");
    } finally {
      setSending(false);
    }
  }

  return (
    <AstroScreenChrome
      title={a.chatTitle}
      subtitle={clientName || threadId}
      showLogout={false}
    >
      <Pressable
        accessibilityRole="button"
        onPress={() => router.back()}
        style={styles.backBtn}
      >
        <Text style={styles.backText}>← {a.close}</Text>
      </Pressable>
      {state === "loading" ? (
        <AstroStateView kind="loading" title={a.loading} />
      ) : null}
      {state === "error" ? (
        <AstroStateView kind="error" title={a.loadError} />
      ) : null}
      {state === "empty" ? (
        <AstroStateView kind="empty" title={a.chatEmpty} />
      ) : null}

      {state === "ready" || state === "empty" ? (
        <FlatList
          data={messages}
          keyExtractor={(m) => m.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View
              style={[
                styles.bubble,
                item.sender === "astrologer"
                  ? styles.bubbleMine
                  : styles.bubbleTheirs,
              ]}
            >
              <Text
                style={[
                  styles.bubbleText,
                  item.sender === "astrologer" && styles.bubbleTextMine,
                ]}
              >
                {item.body}
              </Text>
            </View>
          )}
        />
      ) : null}

      <View style={styles.composer}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder={a.chatPlaceholder}
          placeholderTextColor={colors.muted}
          style={styles.input}
        />
        <Pressable
          accessibilityRole="button"
          disabled={sending || !draft.trim()}
          onPress={() => void onSend()}
          style={[styles.send, (!draft.trim() || sending) && styles.sendDisabled]}
        >
          <Text style={styles.sendText}>{a.chatSend}</Text>
        </Pressable>
      </View>
    </AstroScreenChrome>
  );
}

const styles = StyleSheet.create({
  backBtn: {
    alignSelf: "flex-start",
    marginHorizontal: 16,
    marginBottom: 4,
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  backText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.navy,
  },
  list: {
    padding: 16,
    gap: 8,
    flexGrow: 1,
  },
  bubble: {
    maxWidth: "82%",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    marginBottom: 6,
  },
  bubbleMine: {
    alignSelf: "flex-end",
    backgroundColor: colors.navy,
  },
  bubbleTheirs: {
    alignSelf: "flex-start",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  bubbleText: {
    fontSize: 15,
    lineHeight: 20,
    color: colors.ink,
  },
  bubbleTextMine: {
    color: "#fff",
  },
  composer: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: colors.ink,
  },
  send: {
    backgroundColor: colors.navy,
    borderRadius: 10,
    paddingHorizontal: 14,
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
