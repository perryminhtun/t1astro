import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  FlatList,
  type FlatList as FlatListType,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import type { AssignedClient, ChatMessage } from "@/astrologer/types";
import { useAuth } from "@/auth/AuthContext";
import { AstroScreenChrome } from "@/components/astrologer/AstroScreenChrome";
import { AstroStateView } from "@/components/astrologer/AstroStateView";
import { ChatComposer } from "@/components/astrologer/chat/ChatComposer";
import { ClientChatHeader } from "@/components/astrologer/chat/ClientChatHeader";
import { QuickSnippetChips } from "@/components/astrologer/chat/QuickSnippetChips";
import { useLocale } from "@/i18n/LocaleContext";
import { useAstrologerCopy } from "@/i18n/astrologerStrings";
import {
  fetchChatThreadContext,
  sendChatMessage,
} from "@/services/astrologerService";
import { colors } from "@/theme/colors";

/**
 * AstrologerChatScreen — confirmed booking threads only (own messages).
 * Voice-to-text fills the composer draft; Send is always explicit.
 */
export default function AstrologerChatScreen() {
  const { session } = useAuth();
  const { locale } = useLocale();
  const a = useAstrologerCopy(locale);
  const params = useLocalSearchParams<{
    threadId: string;
    clientName?: string;
    clientId?: string;
  }>();
  const threadId = String(params.threadId ?? "");
  const paramClientName = String(params.clientName ?? "");
  const userId = session?.user.id ?? "";

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [client, setClient] = useState<AssignedClient | null>(null);
  const [clientName, setClientName] = useState(paramClientName);
  const [draft, setDraft] = useState("");
  const [state, setState] = useState<"loading" | "ready" | "error" | "empty">(
    "loading",
  );
  const [sending, setSending] = useState(false);
  const listRef = useRef<FlatListType<ChatMessage>>(null);

  const scrollToLatest = useCallback(() => {
    requestAnimationFrame(() => {
      listRef.current?.scrollToEnd({ animated: true });
    });
  }, []);

  const reload = useCallback(async () => {
    if (!userId || !threadId) return;
    setState("loading");
    try {
      const ctx = await fetchChatThreadContext(userId, threadId);
      setMessages(ctx.messages);
      setClient(ctx.client);
      setClientName(ctx.clientName || paramClientName);
      setState(ctx.messages.length === 0 ? "empty" : "ready");
      if (ctx.messages.length > 0) scrollToLatest();
    } catch {
      setState("error");
    }
  }, [userId, threadId, paramClientName, scrollToLatest]);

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
      scrollToLatest();
    } catch {
      setState("error");
    } finally {
      setSending(false);
    }
  }

  function insertSnippet(text: string) {
    setDraft((prev) => {
      const base = prev.trim();
      if (!base) return text;
      return `${base}${base.endsWith(" ") ? "" : " "}${text}`;
    });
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

      <ClientChatHeader
        client={client}
        clientName={clientName}
        locale={locale}
        labels={{
          birthDate: a.birthDate,
          mweNan: a.mweNan,
          westernAge: a.westernAge,
          birthTime: a.birthTime,
          birthCity: a.birthCity,
          notProvided: a.notProvided,
          clientDetails: a.chatClientDetails,
          hideDetails: a.chatHideDetails,
        }}
      />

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
          ref={listRef}
          data={messages}
          keyExtractor={(m) => m.id}
          contentContainerStyle={styles.list}
          onContentSizeChange={scrollToLatest}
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

      {(state === "ready" || state === "empty") && (
        <>
          <QuickSnippetChips
            locale={locale}
            title={a.chatSnippets}
            onInsert={insertSnippet}
            disabled={sending}
          />
          <ChatComposer
            draft={draft}
            onChangeDraft={setDraft}
            onSend={() => void onSend()}
            sending={sending}
            locale={locale}
            copy={{
              placeholder: a.chatPlaceholder,
              send: a.chatSend,
              micStart: a.micStart,
              micStop: a.micStop,
              listening: a.listening,
              speechLangMy: a.speechLangMy,
              speechLangEn: a.speechLangEn,
              speechLangZh: a.speechLangZh,
              micPermissionDenied: a.micPermissionDenied,
              openSettings: a.openSettings,
              useTypingFallback: a.useTypingFallback,
              speechErrorKeepDraft: a.speechErrorKeepDraft,
              networkErrorKeepDraft: a.networkErrorKeepDraft,
            }}
          />
        </>
      )}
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
});
