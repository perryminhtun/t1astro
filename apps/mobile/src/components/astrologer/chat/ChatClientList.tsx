import { Pressable, StyleSheet, Text, View } from "react-native";

import type { AssignedClient, AstrologerBooking } from "@/astrologer/types";
import { colors } from "@/theme/colors";

type ThreadRow = {
  client: AssignedClient;
  booking: AstrologerBooking | null;
  threadId: string | null;
};

type Props = {
  title: string;
  empty: string;
  rows: ThreadRow[];
  selectedClientId: string | null;
  onSelect: (row: ThreadRow) => void;
};

/** Left pane: assigned clients with confirmed chat threads first. */
export function ChatClientList({
  title,
  empty,
  rows,
  selectedClientId,
  onSelect,
}: Props) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>{title}</Text>
      {rows.length === 0 ? (
        <Text style={styles.empty}>{empty}</Text>
      ) : (
        <View style={styles.list}>
          {rows.map((row) => {
            const active = row.client.id === selectedClientId;
            const chatOpen = Boolean(row.threadId);
            return (
              <Pressable
                key={row.client.id}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => onSelect(row)}
                style={[styles.item, active && styles.itemActive]}
              >
                <Text style={[styles.name, active && styles.nameActive]}>
                  {row.client.displayName}
                </Text>
                <Text style={[styles.meta, active && styles.metaActive]}>
                  {chatOpen
                    ? row.booking?.slotLabel ?? "Chat"
                    : "No confirmed chat"}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

export type { ThreadRow };

const styles = StyleSheet.create({
  wrap: {
    flexGrow: 0,
    flexShrink: 0,
    gap: 8,
  },
  title: {
    fontSize: 13,
    fontWeight: "800",
    color: colors.navy,
    paddingHorizontal: 4,
  },
  empty: {
    fontSize: 13,
    color: colors.muted,
  },
  list: {
    gap: 6,
    paddingBottom: 8,
  },
  item: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
    gap: 2,
  },
  itemActive: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  name: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.ink,
  },
  nameActive: {
    color: colors.gold,
  },
  meta: {
    fontSize: 11,
    color: colors.muted,
  },
  metaActive: {
    color: "#E8ECF5",
  },
});
