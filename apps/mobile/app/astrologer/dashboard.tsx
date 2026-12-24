import { Redirect, router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import type {
  AssignedClient,
  AstrologerBooking,
  AstrologerDashboardBundle,
  AstrologerReadingNote,
  BookingStatus,
  ReadingPeriod,
} from "@/astrologer/types";
import { useAuth } from "@/auth/AuthContext";
import { AstroScreenChrome } from "@/components/astrologer/AstroScreenChrome";
import { AstroSectionCard } from "@/components/astrologer/AstroSectionCard";
import { AstroStateView } from "@/components/astrologer/AstroStateView";
import {
  AstrologerTabBar,
  type AstrologerTabId,
} from "@/components/astrologer/AstrologerTabBar";
import { ChartCalculatorTab } from "@/components/astrologer/ChartCalculatorTab";
import { ClientDetailModal } from "@/components/astrologer/ClientDetailModal";
import { QrShareSection } from "@/components/astrologer/QrShareSection";
import { useLocale } from "@/i18n/LocaleContext";
import { useAstrologerCopy } from "@/i18n/astrologerStrings";
import { formatMmk } from "@/marketplace/formatMmk";
import {
  fetchAstrologerDashboard,
  upsertReadingNote,
} from "@/services/astrologerService";
import { colors } from "@/theme/colors";

type Load =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "empty" }
  | { status: "ready"; data: AstrologerDashboardBundle };

export default function AstrologerDashboardScreen() {
  const { session } = useAuth();
  const { locale } = useLocale();
  const a = useAstrologerCopy(locale);
  const [tab, setTab] = useState<AstrologerTabId>("overview");
  const [load, setLoad] = useState<Load>({ status: "loading" });
  const [client, setClient] = useState<AssignedClient | null>(null);
  const [editing, setEditing] = useState<AstrologerReadingNote | null>(null);
  const [saving, setSaving] = useState(false);

  const userId = session?.user.id ?? "";

  const reload = useCallback(async () => {
    if (!userId) return;
    setLoad((prev) => (prev.status === "ready" ? prev : { status: "loading" }));
    try {
      const data = await fetchAstrologerDashboard(userId);
      setLoad({ status: "ready", data });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "error";
      if (msg === "NO_OWN_DATA") {
        setLoad({ status: "ready", data: {
          profile: {
            userId,
            displayName: "",
            publicSlug: null,
            phoneE164: null,
            email: null,
            cityRegion: null,
            avatarUrl: null,
            bio: "",
            specialties: [],
            languages: ["my"],
            experienceYears: 0,
            proofNotes: null,
            consultationFeeMmk: 0,
            commissionBp: 1000,
            capacityLimit: 0,
            currentActive: 0,
            availabilityNote: "",
            bannerFeatured: false,
            registrationFeeStatus: "unpaid",
            registrationFeeMmk: 0,
            registrationPaidAt: null,
            registrationExpiresAt: null,
            profileCompletenessPct: 0,
            verificationLabel: "verified",
            payout: null,
          },
          overview: {
            todayBookings: [],
            unreadChatCount: 0,
            pendingBookingCount: 0,
            currentActive: 0,
            capacityLimit: 0,
            monthPayoutMmk: 0,
            bannerFeatured: false,
            registrationExpiresAt: null,
            registrationNearExpiry: false,
          },
          clients: [],
          readings: [],
          bookings: [],
          payouts: [],
          upcomingMondayPayout: null,
        } });
      } else {
        setLoad({ status: "error", message: a.loadError });
      }
    }
  }, [userId, a.loadError]);

  useEffect(() => {
    void reload();
  }, [reload]);

  if (session?.user.astrologerStatus !== "approved") {
    return <Redirect href="/astrologer" />;
  }

  const tabLabels = {
    overview: a.tabOverview,
    clients: a.tabClients,
    chart: a.tabChart,
    readings: a.tabReadings,
    bookings: a.tabBookings,
    earnings: a.tabEarnings,
  };

  async function onSaveReading(send: boolean) {
    if (!editing || !userId) return;
    setSaving(true);
    try {
      await upsertReadingNote(userId, {
        id: editing.id.startsWith("rd-new") ? undefined : editing.id,
        clientId: editing.clientId,
        clientName: editing.clientName,
        period: editing.period,
        notes: editing.notes,
        remedies: editing.remedies,
        warnings: editing.warnings,
        dos: editing.dos,
        donts: editing.donts,
        send,
      });
      setEditing(null);
      await reload();
    } finally {
      setSaving(false);
    }
  }

  function bookingStatusLabel(status: BookingStatus): string {
    switch (status) {
      case "pending_verification":
        return a.statusPendingPayment;
      case "confirmed":
        return a.statusConfirmed;
      case "completed":
        return a.statusCompleted;
      case "cancelled":
        return a.statusCancelled;
    }
  }

  function periodLabel(period: ReadingPeriod): string {
    switch (period) {
      case "weekly":
        return a.periodWeekly;
      case "monthly":
        return a.periodMonthly;
      case "yearly":
        return a.periodYearly;
    }
  }

  function openChat(booking: AstrologerBooking) {
    if (booking.status !== "confirmed" || !booking.chatThreadId) return;
    router.push({
      pathname: "/astrologer/chat/[threadId]",
      params: {
        threadId: booking.chatThreadId,
        clientName: booking.clientName,
        clientId: booking.clientId,
      },
    });
  }

  return (
    <AstroScreenChrome title={a.astroDashboardTitle} showLogout>
      <AstrologerTabBar active={tab} labels={tabLabels} onChange={setTab} />

      {load.status === "loading" ? (
        <AstroStateView kind="loading" title={a.loading} />
      ) : null}
      {load.status === "error" ? (
        <AstroStateView kind="error" title={a.loadError} />
      ) : null}
      {load.status === "empty" ? (
        <AstroStateView kind="empty" title={a.emptyOwnData} />
      ) : null}

      {load.status === "ready" ? (
        <ScrollView
          style={styles.scrollFlex}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          {tab === "overview" ? (
            <OverviewTab
              data={load.data}
              a={a}
              locale={locale}
              bookingStatusLabel={bookingStatusLabel}
              onOpenChat={openChat}
            />
          ) : null}

          {tab === "clients" ? (
            <View style={styles.stack}>
              <Text style={styles.sectionHead}>{a.clientsTitle}</Text>
              {load.data.clients.length === 0 ? (
                <AstroStateView
                  kind="empty"
                  title={a.clientsEmpty}
                  detail={a.clientsEmptyNext}
                />
              ) : (
                load.data.clients.map((c) => (
                  <Pressable
                    key={c.id}
                    style={styles.listRow}
                    onPress={() => setClient(c)}
                  >
                    <Text style={styles.listTitle}>{c.displayName}</Text>
                    <Text style={styles.listMeta}>{a.clientDetail} →</Text>
                  </Pressable>
                ))
              )}
            </View>
          ) : null}

          {tab === "chart" ? (
            <ChartCalculatorTab
              userId={userId}
              locale={locale}
              onSaved={reload}
            />
          ) : null}

          {tab === "readings" ? (
            <View style={styles.stack}>
              <View style={styles.rowBetween}>
                <Text style={styles.sectionHead}>{a.readingsTitle}</Text>
                <Pressable
                  onPress={() => {
                    const first = load.data.clients[0];
                    if (!first) return;
                    setEditing({
                      id: `rd-new-${Date.now()}`,
                      clientId: first.id,
                      clientName: first.displayName,
                      period: "weekly",
                      notes: "",
                      remedies: "",
                      warnings: "",
                      dos: "",
                      donts: "",
                      updatedAt: new Date().toISOString(),
                      sentAt: null,
                    });
                  }}
                  style={styles.smallBtn}
                >
                  <Text style={styles.smallBtnText}>{a.newReading}</Text>
                </Pressable>
              </View>
              {load.data.readings.length === 0 && !editing ? (
                <AstroStateView
                  kind="empty"
                  title={a.readingsEmpty}
                  detail={a.readingsEmptyNext}
                />
              ) : null}
              {load.data.readings.map((r) => (
                <AstroSectionCard
                  key={r.id}
                  title={`${r.clientName} · ${periodLabel(r.period)}`}
                  hint={r.sentAt ? a.readingSent : a.readingDraft}
                >
                  <Text style={styles.bodyText} numberOfLines={3}>
                    {r.notes || "—"}
                  </Text>
                  <Pressable
                    onPress={() => setEditing({ ...r })}
                    style={styles.smallBtn}
                  >
                    <Text style={styles.smallBtnText}>{a.editReading}</Text>
                  </Pressable>
                </AstroSectionCard>
              ))}
              {editing ? (
                <AstroSectionCard title={a.editReading}>
                  <Field
                    label={a.notes}
                    value={editing.notes}
                    onChange={(v) => setEditing({ ...editing, notes: v })}
                  />
                  <Field
                    label={a.remedies}
                    value={editing.remedies}
                    onChange={(v) => setEditing({ ...editing, remedies: v })}
                  />
                  <Field
                    label={a.warnings}
                    value={editing.warnings}
                    onChange={(v) => setEditing({ ...editing, warnings: v })}
                  />
                  <Field
                    label={a.dos}
                    value={editing.dos}
                    onChange={(v) => setEditing({ ...editing, dos: v })}
                  />
                  <Field
                    label={a.donts}
                    value={editing.donts}
                    onChange={(v) => setEditing({ ...editing, donts: v })}
                  />
                  <View style={styles.periodRow}>
                    {(["weekly", "monthly", "yearly"] as const).map((p) => (
                      <Pressable
                        key={p}
                        onPress={() => setEditing({ ...editing, period: p })}
                        style={[
                          styles.periodChip,
                          editing.period === p && styles.periodChipOn,
                        ]}
                      >
                        <Text
                          style={[
                            styles.periodText,
                            editing.period === p && styles.periodTextOn,
                          ]}
                        >
                          {periodLabel(p)}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                  <View style={styles.rowBetween}>
                    <Pressable
                      disabled={saving}
                      onPress={() => void onSaveReading(false)}
                      style={styles.smallBtn}
                    >
                      <Text style={styles.smallBtnText}>{a.saveDraft}</Text>
                    </Pressable>
                    <Pressable
                      disabled={saving}
                      onPress={() => void onSaveReading(true)}
                      style={[styles.smallBtn, styles.smallBtnPrimary]}
                    >
                      <Text style={[styles.smallBtnText, styles.smallBtnPrimaryText]}>
                        {a.sendReading}
                      </Text>
                    </Pressable>
                  </View>
                </AstroSectionCard>
              ) : null}
            </View>
          ) : null}

          {tab === "bookings" ? (
            <View style={styles.stack}>
              <Text style={styles.sectionHead}>{a.bookingsTitle}</Text>
              {load.data.bookings.length === 0 ? (
                <AstroStateView
                  kind="empty"
                  title={a.bookingsEmpty}
                  detail={a.bookingsEmptyNext}
                />
              ) : (
                load.data.bookings.map((b) => (
                  <AstroSectionCard
                    key={b.id}
                    title={b.clientName}
                    hint={`${b.slotLabel} · ${bookingStatusLabel(b.status)}`}
                  >
                    <Text style={styles.bodyText}>
                      {formatMmk(b.feeMmk, locale)} MMK →{" "}
                      {formatMmk(b.payoutMmk, locale)} MMK net
                    </Text>
                    {b.status === "confirmed" && b.chatThreadId ? (
                      <Pressable
                        onPress={() => openChat(b)}
                        style={styles.smallBtn}
                      >
                        <Text style={styles.smallBtnText}>{a.openChat}</Text>
                      </Pressable>
                    ) : (
                      <Text style={styles.locked}>{a.chatLocked}</Text>
                    )}
                  </AstroSectionCard>
                ))
              )}
            </View>
          ) : null}

          {tab === "earnings" ? (
            <EarningsTab
              data={load.data}
              a={a}
              locale={locale}
              status={session?.user.astrologerStatus}
            />
          ) : null}
        </ScrollView>
      ) : null}

      <ClientDetailModal
        client={client}
        locale={locale}
        labels={{
          birthDate: a.birthDate,
          mweNan: a.mweNan,
          westernAge: a.westernAge,
          birthTime: a.birthTime,
          birthCity: a.birthCity,
          notProvided: a.notProvided,
          assignedBy: a.assignedBy,
          close: a.close,
          savedChart: a.savedChart,
          assignment: (source) => {
            if (source === "auto") return a.assignmentAuto;
            if (source === "admin") return a.assignmentAdmin;
            return a.assignmentUser;
          },
        }}
        onClose={() => setClient(null)}
      />
    </AstroScreenChrome>
  );
}

function OverviewTab({
  data,
  a,
  locale,
  bookingStatusLabel,
  onOpenChat,
}: {
  data: AstrologerDashboardBundle;
  a: ReturnType<typeof useAstrologerCopy>;
  locale: "my" | "en" | "zh";
  bookingStatusLabel: (s: BookingStatus) => string;
  onOpenChat: (b: AstrologerBooking) => void;
}) {
  const o = data.overview;
  return (
    <View style={styles.stack}>
      <AstroSectionCard title={a.todayBookings}>
        {o.todayBookings.length === 0 ? (
          <AstroStateView
            kind="empty"
            title={a.noTodayBookings}
            detail={a.todayEmptyNext}
          />
        ) : (
          o.todayBookings.map((b) => (
            <Pressable
              key={b.id}
              style={styles.miniRow}
              onPress={() => onOpenChat(b)}
            >
              <Text style={styles.listTitle}>{b.clientName}</Text>
              <Text style={styles.listMeta}>
                {b.slotLabel} · {bookingStatusLabel(b.status)}
              </Text>
            </Pressable>
          ))
        )}
      </AstroSectionCard>
      <View style={styles.metrics}>
        <Metric label={a.unreadChats} value={String(o.unreadChatCount)} />
        <Metric label={a.pendingChats} value={String(o.pendingBookingCount)} />
        <Metric
          label={a.capacity}
          value={a.capacityValue(o.currentActive, o.capacityLimit)}
        />
      </View>
      {data.upcomingMondayPayout ? (
        <AstroSectionCard title={a.upcomingMondayPayout}>
          <Text style={styles.bigMoney}>
            {formatMmk(data.upcomingMondayPayout.netPayout90pctMmk, locale)} MMK
          </Text>
          <Text style={styles.bodyText}>
            {data.upcomingMondayPayout.weekStartDate} –{" "}
            {data.upcomingMondayPayout.weekEndDate} · {a.payoutPendingStatus}
          </Text>
          <Text style={styles.note}>{a.weeklyPayoutCopy}</Text>
        </AstroSectionCard>
      ) : (
        <AstroSectionCard title={a.upcomingMondayPayout}>
          <Text style={styles.note}>{a.weeklyPayoutCopy}</Text>
        </AstroSectionCard>
      )}
      <AstroSectionCard title={a.monthPayout}>
        <Text style={styles.bigMoney}>
          {formatMmk(o.monthPayoutMmk, locale)} MMK
        </Text>
        <Text style={styles.note}>{a.monetizationNote}</Text>
      </AstroSectionCard>
      <AstroSectionCard title={a.bannerStatus}>
        <Text style={styles.bodyText}>
          {o.bannerFeatured ? a.featuredOn : a.featuredOff}
        </Text>
      </AstroSectionCard>
      <AstroSectionCard title={a.registrationExpires}>
        <Text style={styles.bodyText}>
          {o.registrationExpiresAt
            ? new Date(o.registrationExpiresAt).toLocaleDateString(locale)
            : a.notProvided}
        </Text>
        {o.registrationNearExpiry ? (
          <View style={styles.renewBanner}>
            <Text style={styles.renewText}>{a.renewBanner}</Text>
            <Pressable
              accessibilityRole="button"
              style={styles.renewBtn}
              onPress={() => {
                /* Payment placeholder — renew flow later. */
              }}
            >
              <Text style={styles.renewBtnText}>{a.renewCta}</Text>
            </Pressable>
          </View>
        ) : null}
      </AstroSectionCard>
    </View>
  );
}

function EarningsTab({
  data,
  a,
  locale,
  status,
}: {
  data: AstrologerDashboardBundle;
  a: ReturnType<typeof useAstrologerCopy>;
  locale: "my" | "en" | "zh";
  status: string | null | undefined;
}) {
  const p = data.profile;
  const commissionPct = p.commissionBp / 100;
  return (
    <View style={styles.stack}>
      <AstroSectionCard title={a.earningsTitle}>
        <Row
          label={a.consultationFee}
          value={`${formatMmk(p.consultationFeeMmk, locale)} MMK`}
        />
        <Row
          label={a.platformCommission}
          value={a.commissionValue(commissionPct)}
        />
        <Text style={styles.note}>{a.weeklyPayoutCopy}</Text>
      </AstroSectionCard>
      <AstroSectionCard title={a.payoutAccountSummary}>
        {p.payout ? (
          <>
            <Row label={a.payoutMethod} value={p.payout.method} />
            <Row label={a.payoutAccountName} value={p.payout.accountName} />
            <Row label={a.payoutAccountNumber} value={p.payout.accountNumber} />
          </>
        ) : (
          <AstroStateView kind="empty" title={a.earningsPayoutEmpty} />
        )}
      </AstroSectionCard>
      <AstroSectionCard title={a.mondayPayoutBalance}>
        {data.upcomingMondayPayout ? (
          <>
            <Text style={styles.bigMoney}>
              {formatMmk(data.upcomingMondayPayout.netPayout90pctMmk, locale)} MMK
            </Text>
            <Text style={styles.bodyText}>
              {data.upcomingMondayPayout.weekStartDate} –{" "}
              {data.upcomingMondayPayout.weekEndDate} · {a.payoutPendingStatus}
            </Text>
          </>
        ) : (
          <AstroStateView kind="empty" title={a.earningsMondayEmpty} />
        )}
      </AstroSectionCard>
      <AstroSectionCard title={a.payoutHistory}>
        {data.payouts.filter(
          (row) => row.status === "paid" || row.status === "paid_out",
        ).length === 0 ? (
          <AstroStateView kind="empty" title={a.payoutEmpty} />
        ) : (
          data.payouts
            .filter((row) => row.status === "paid" || row.status === "paid_out")
            .map((row) => (
              <View key={row.id} style={styles.miniRow}>
                <Text style={styles.listTitle}>{row.periodKey}</Text>
                <Text style={styles.listMeta}>
                  {a.grossFee} {formatMmk(row.grossMmk, locale)} · {a.netPayout}{" "}
                  {formatMmk(row.netMmk, locale)} ·{" "}
                  {row.status === "paid_out" ? "paid_out" : a.payoutPaid}
                  {row.transferRef
                    ? ` · ${a.transferRefLabel} ${row.transferRef}`
                    : ""}
                </Text>
              </View>
            ))
        )}
      </AstroSectionCard>
      <AstroSectionCard title={a.profileSection}>
        <Row label={a.bio} value={p.bio} />
        <Row label={a.specialties} value={p.specialties.join(", ")} />
        <Row label={a.languages} value={p.languages.join(", ")} />
        <Row
          label={a.experience}
          value={a.yearsExperience(p.experienceYears)}
        />
        <Row
          label={a.capacityAvailability}
          value={`${a.capacityValue(p.currentActive, p.capacityLimit)} · ${p.availabilityNote}`}
        />
      </AstroSectionCard>
      {p.publicSlug ? (
        <QrShareSection
          status={status}
          displayName={p.displayName}
          publicSlug={p.publicSlug}
          verified={p.verificationLabel === "verified"}
          locale={locale}
        />
      ) : (
        <AstroSectionCard title={a.myQrShare}>
          <AstroStateView kind="empty" title={a.earningsQrEmpty} />
        </AstroSectionCard>
      )}
      <Text style={styles.note}>{a.monetizationNote}</Text>
    </View>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>{value}</Text>
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ gap: 2 }}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.bodyText}>{value}</Text>
    </View>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <View style={{ gap: 4 }}>
      <Text style={styles.metricLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        multiline
        style={styles.input}
        placeholderTextColor={colors.muted}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  scrollFlex: {
    flex: 1,
  },
  scroll: {
    padding: 16,
    paddingTop: 20,
    paddingBottom: 88,
    gap: 12,
  },
  stack: {
    gap: 12,
  },
  sectionHead: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.navy,
  },
  listRow: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 4,
  },
  listTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.navy,
  },
  listMeta: {
    fontSize: 13,
    color: colors.muted,
  },
  bodyText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.ink,
  },
  note: {
    fontSize: 12,
    lineHeight: 17,
    color: colors.muted,
  },
  bigMoney: {
    fontSize: 26,
    fontWeight: "800",
    color: colors.gold,
  },
  metrics: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  metric: {
    flexGrow: 1,
    minWidth: "30%",
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    gap: 4,
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.4,
    color: colors.muted,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.navy,
  },
  miniRow: {
    paddingVertical: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    gap: 2,
  },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  smallBtn: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#EEF1F6",
  },
  smallBtnPrimary: {
    backgroundColor: colors.navy,
  },
  smallBtnText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.navy,
  },
  smallBtnPrimaryText: {
    color: colors.gold,
  },
  locked: {
    fontSize: 12,
    color: colors.muted,
    fontStyle: "italic",
  },
  input: {
    minHeight: 64,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 10,
    textAlignVertical: "top",
    color: colors.ink,
    backgroundColor: "#FBFCFF",
  },
  periodRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  periodChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: "#EEF1F6",
  },
  periodChipOn: {
    backgroundColor: colors.navy,
  },
  periodText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.muted,
  },
  periodTextOn: {
    color: colors.gold,
  },
  renewBanner: {
    marginTop: 8,
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#FFF6E5",
    borderWidth: 1,
    borderColor: colors.gold,
    gap: 10,
  },
  renewText: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.navy,
    fontWeight: "600",
  },
  renewBtn: {
    alignSelf: "flex-start",
    backgroundColor: colors.navy,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  renewBtnText: {
    color: colors.gold,
    fontWeight: "800",
    fontSize: 13,
  },
});
