import { astrologerUsesSplitLayout } from "@t1astro/shared";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FlatList,
  type FlatList as FlatListType,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import type {
  AssignedClient,
  ChatMessage,
  ChatSendPayload,
} from "@/astrologer/types";
import { useAuth } from "@/auth/AuthContext";
import { AstroScreenChrome } from "@/components/astrologer/AstroScreenChrome";
import { AstroStateView } from "@/components/astrologer/AstroStateView";
import { BirthChartSummary } from "@/components/astrologer/chat/BirthChartSummary";
import { ChatClientList, type ThreadRow } from "@/components/astrologer/chat/ChatClientList";
import { ChatComposer } from "@/components/astrologer/chat/ChatComposer";
import { ClientChatHeader } from "@/components/astrologer/chat/ClientChatHeader";
import { QuickSnippetChips } from "@/components/astrologer/chat/QuickSnippetChips";
import { useLocale } from "@/i18n/LocaleContext";
import { useAstrologerCopy } from "@/i18n/astrologerStrings";
import { useClientSurface } from "@/navigation/useClientSurface";
import {
  fetchAstrologerChatWorkspace,
  fetchChatThreadContext,
  sendChatMessage,
} from "@/services/astrologerService";
import { colors } from "@/theme/colors";

/**
 * AstrologerChatScreen — confirmed booking threads only (own messages).
 * Voice-to-text fills the composer draft; Translate previews; Send is explicit.
 * Tablet + web browser: split view (clients + chart | chat + composer).
 */
export default function AstrologerChatScreen() {
  const { session } = useAuth();
  const { locale } = useLocale();
  const a = useAstrologerCopy(locale);
  const surface = useClientSurface();
  const split = astrologerUsesSplitLayout(surface);
  const { width } = useWindowDimensions();
  const stackedSplit = split && width < 700;
  const params = useLocalSearchParams<{
    threadId: string;
    clientName?: string;
    clientId?: string;
  }>();
  const initialThreadId = String(params.threadId ?? "");
  const paramClientName = String(params.clientName ?? "");
  const userId = session?.user.id ?? "";

  const [threadId, setThreadId] = useState(initialThreadId);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [client, setClient] = useState<AssignedClient | null>(null);
  const [clientName, setClientName] = useState(paramClientName);
  const [workspace, setWorkspace] = useState<ThreadRow[]>([]);
  const [draft, setDraft] = useState("");
  const [state, setState] = useState<"loading" | "ready" | "error" | "empty">(
    "loading",
  );
  const [sending, setSending] = useState(false);
  const listRef = useRef<FlatListType<ChatMessage>>(null);

  useEffect(() => {
    setThreadId(initialThreadId);
  }, [initialThreadId]);

  const scrollToLatest = useCallback(() => {
    requestAnimationFrame(() => {
      listRef.current?.scrollToEnd({ animated: true });
    });
  }, []);

  const reloadWorkspace = useCallback(async () => {
    if (!userId || !split) return;
    try {
      const rows = await fetchAstrologerChatWorkspace(userId);
      setWorkspace(rows);
    } catch {
      setWorkspace([]);
    }
  }, [userId, split]);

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

  useEffect(() => {
    void reloadWorkspace();
  }, [reloadWorkspace]);

  const composerCopy = useMemo(
    () => ({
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
      translate: a.chatTranslate,
      translating: a.chatTranslating,
      translateTarget: a.chatTranslateTarget,
      originalBurmese: a.chatOriginalBurmese,
      translationPreview: a.chatTranslationPreview,
      stubTranslationNote: a.chatStubTranslationNote,
      liveTranslationNote: a.chatLiveTranslationNote,
    }),
    [a],
  );

  if (session?.user.astrologerStatus !== "approved") {
    return <Redirect href="/astrologer" />;
  }

  async function onSend(payload: ChatSendPayload) {
    if (!payload.body.trim() || !userId || sending) return;
    setSending(true);
    try {
      const msg = await sendChatMessage(userId, threadId, payload);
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

  function onSelectClient(row: ThreadRow) {
    if (!row.threadId) return;
    setDraft("");
    setThreadId(row.threadId);
    setClientName(row.client.displayName);
  }

  const chatColumn = (
    <View style={styles.chatCol}>
      {!split ? (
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
      ) : (
        <Text style={styles.chatHeading}>
          {a.chatTitle}
          {clientName ? ` · ${clientName}` : ""}
        </Text>
      )}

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
              {item.translatedText &&
              item.translatedText !== item.originalText ? (
                <Text
                  style={[
                    styles.bubbleMeta,
                    item.sender === "astrologer" && styles.bubbleMetaMine,
                  ]}
                >
                  {item.originalText}
                </Text>
              ) : null}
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
            onSend={(payload) => void onSend(payload)}
            sending={sending}
            locale={locale}
            clientLang={client?.preferredLang}
            copy={composerCopy}
          />
        </>
      )}
    </View>
  );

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

      {split ? (
        <View
          style={[styles.splitRoot, stackedSplit && styles.splitRootStacked]}
        >
          <View
            style={[styles.leftPane, stackedSplit && styles.leftPaneStacked]}
          >
            <ScrollView
              style={styles.leftScroll}
              contentContainerStyle={styles.leftPaneContent}
            >
              <ChatClientList
                title={a.splitClients}
                empty={a.clientsEmpty}
                rows={workspace}
                selectedClientId={client?.id ?? null}
                onSelect={onSelectClient}
              />
              <BirthChartSummary
                client={client}
                locale={locale}
                labels={{
                  birthChart: a.birthChart,
                  birthChartSummary: a.birthChartSummary,
                  birthDate: a.birthDate,
                  mweNan: a.mweNan,
                  westernAge: a.westernAge,
                  birthTime: a.birthTime,
                  birthCity: a.birthCity,
                  notProvided: a.notProvided,
                  clientLanguage: a.clientLanguage,
                }}
              />
            </ScrollView>
          </View>
          <View style={styles.rightPane}>{chatColumn}</View>
        </View>
      ) : (
        chatColumn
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
  splitRoot: {
    flex: 1,
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 12,
    paddingBottom: 8,
    minHeight: 480,
  },
  splitRootStacked: {
    flexDirection: "column",
  },
  leftPane: {
    width: 280,
    maxWidth: 280,
    flexGrow: 0,
    flexShrink: 0,
    flexBasis: 280,
    minHeight: 0,
  },
  leftScroll: {
    flex: 1,
    width: 280,
    maxWidth: 280,
  },
  leftPaneContent: {
    gap: 10,
    paddingBottom: 8,
  },
  leftPaneStacked: {
    width: "100%",
    maxWidth: "100%",
    flexBasis: "auto",
    maxHeight: 360,
  },
  rightPane: {
    flex: 1,
    flexGrow: 1,
    minWidth: 280,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: colors.canvas,
  },
  chatCol: {
    flex: 1,
  },
  chatHeading: {
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 6,
    fontSize: 15,
    fontWeight: "800",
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
  bubbleMeta: {
    marginTop: 6,
    fontSize: 12,
    lineHeight: 16,
    color: colors.muted,
  },
  bubbleMetaMine: {
    color: "#D5DCEC",
  },
});
