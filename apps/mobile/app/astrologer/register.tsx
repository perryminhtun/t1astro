import { T1_ASTRO_RECEIVING_WALLET } from "@t1astro/shared";
import { Redirect, router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  getRegistrationStep1Errors,
  hasStep1Errors,
  parseExperienceYears,
  type Step1Field,
  type Step1FieldErrorCode,
  type Step1FieldErrors,
} from "@/astrologer/registrationStep1";
import type {
  AstrologerLang,
  AstrologerRegistrationDraft,
  AstrologerSpecialty,
  PayoutMethod,
  RegistrationPaymentMethod,
} from "@/astrologer/types";
import {
  ANNUAL_REGISTRATION_FEE_MMK,
  ASTROLOGER_LANGS,
  ASTROLOGER_SPECIALTIES,
  PAYOUT_METHODS,
  REGISTRATION_PAYMENT_METHODS,
} from "@/astrologer/types";
import { useAuth } from "@/auth/AuthContext";
import { AstroScreenChrome } from "@/components/astrologer/AstroScreenChrome";
import { AstroSectionCard } from "@/components/astrologer/AstroSectionCard";
import { ProfilePhotoPicker } from "@/components/astrologer/ProfilePhotoPicker";
import { PaymentInstructions } from "@/components/payments/PaymentInstructions";
import { SlipPicker } from "@/components/payments/SlipPicker";
import { useLocale } from "@/i18n/LocaleContext";
import { useAstrologerCopy } from "@/i18n/astrologerStrings";
import { useSubscriptionCopy } from "@/i18n/subscriptionStrings";
import { formatMmk } from "@/marketplace/formatMmk";
import type { PaymentSlip } from "@/payments/slip";
import {
  isAlreadySubmittedCode,
  messageForRegistrationError,
  registrationErrorCode,
} from "@/astrologer/registrationSubmit";
import {
  registerAstrologer,
  validateRegistrationStep,
} from "@/services/astrologerService";
import { fetchAstrologerRegistrationApi } from "@/services/paymentApi";
import { colors } from "@/theme/colors";

type Step = 1 | 2 | 3;

function emptyDraft(
  displayName: string,
  phone: string,
  email: string,
): AstrologerRegistrationDraft {
  return {
    displayName,
    phoneE164: phone,
    email,
    cityRegion: "",
    avatarUrl: "",
    bio: "",
    specialties: [],
    languages: [],
    experienceYears: Number.NaN,
    proofNotes: "",
    consultationFeeMmk: 30000,
    capacityLimit: 10,
    registrationPaymentMethod: "kbzpay",
    payoutMethod: "kbzpay",
    payoutAccountName: "",
    payoutAccountNumber: "",
    payoutQrUrl: "",
    acceptedTermsAndCommission: false,
    paymentTransactionId: "",
    paymentSlipMime: "",
    paymentSlipBase64: "",
  };
}

export default function AstrologerRegisterScreen() {
  const { session, updateProfile, logout } = useAuth();
  const { locale } = useLocale();
  const a = useAstrologerCopy(locale);
  const pay = useSubscriptionCopy(locale);
  const insets = useSafeAreaInsets();
  const footerPad = Math.max(insets.bottom, 16);
  const status = session?.user.astrologerStatus ?? "none";

  const [step, setStep] = useState<Step>(1);
  const [draft, setDraft] = useState<AstrologerRegistrationDraft>(() =>
    emptyDraft(
      session?.user.displayName ?? "",
      session?.user.phoneE164 ?? "",
      session?.user.email ?? "",
    ),
  );
  const [slip, setSlip] = useState<PaymentSlip | null>(null);
  const [experienceYearsInput, setExperienceYearsInput] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Step1FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const specialtyLabel = useMemo(
    () =>
      ({
        mahabote: a.specialtyMahabote,
        kp: a.specialtyKp,
        horoscope: a.specialtyHoroscope,
        remedies: a.specialtyRemedies,
        love: a.specialtyLove,
        career: a.specialtyCareer,
        education: a.specialtyEducation,
        health: a.specialtyHealth,
      }) satisfies Record<AstrologerSpecialty, string>,
    [a],
  );

  const langLabel = useMemo(
    () =>
      ({
        my: a.langMy,
        en: a.langEn,
        zh: "中文",
      }) satisfies Record<AstrologerLang, string>,
    [a],
  );

  useEffect(() => {
    const userId = session?.user.id;
    if (!userId) return;
    let cancelled = false;
    void fetchAstrologerRegistrationApi(userId).then((row) => {
      if (cancelled || !row) return;
      if (
        row.status === "pending" ||
        row.status === "approved" ||
        row.status === "suspended"
      ) {
        updateProfile({
          astrologerStatus: row.status,
          roles: ["user", "astrologer"],
          primaryRole: "astrologer",
        });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [session?.user.id, updateProfile]);

  if (!session) {
    return <Redirect href="/login" />;
  }

  if (status === "approved" || status === "pending" || status === "suspended") {
    return <Redirect href="/astrologer" />;
  }

  function clearFieldError(field: Step1Field) {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function patch(partial: Partial<AstrologerRegistrationDraft>) {
    setDraft((prev) => ({ ...prev, ...partial }));
    setError(null);
    if ("displayName" in partial) clearFieldError("displayName");
    if ("phoneE164" in partial) clearFieldError("phone");
    if ("cityRegion" in partial) clearFieldError("cityRegion");
    if ("bio" in partial) clearFieldError("bio");
  }

  function toggleSpecialty(key: AstrologerSpecialty) {
    setDraft((prev) => {
      const has = prev.specialties.includes(key);
      return {
        ...prev,
        specialties: has
          ? prev.specialties.filter((s) => s !== key)
          : [...prev.specialties, key],
      };
    });
    setError(null);
    clearFieldError("specialties");
  }

  function toggleLang(key: AstrologerLang) {
    setDraft((prev) => {
      const has = prev.languages.includes(key);
      return {
        ...prev,
        languages: has
          ? prev.languages.filter((l) => l !== key)
          : [...prev.languages, key],
      };
    });
    setError(null);
    clearFieldError("languages");
  }

  function fieldErrorText(code: Step1FieldErrorCode | undefined): string | undefined {
    if (!code) return undefined;
    switch (code) {
      case "display_name_required":
        return a.errorDisplayNameRequired;
      case "phone_required":
        return a.errorPhoneRequired;
      case "phone_invalid":
        return a.errorPhoneInvalid;
      case "city_required":
        return a.errorCityRequired;
      case "experience_required":
        return a.errorExperienceRequired;
      case "experience_invalid":
        return a.errorExperienceInvalid;
      case "specialties_required":
        return a.errorSpecialtiesRequired;
      case "languages_required":
        return a.errorLanguagesRequired;
      case "bio_required":
        return a.errorBioRequired;
      default:
        return a.validationError;
    }
  }

  async function onNext() {
    let current =
      step === 3 && slip
        ? {
            ...draft,
            paymentSlipMime: slip.mimeType,
            paymentSlipBase64: slip.base64,
          }
        : draft;
    if (step === 1) {
      const nextErrors = getRegistrationStep1Errors(
        current,
        experienceYearsInput,
      );
      if (hasStep1Errors(nextErrors)) {
        setFieldErrors(nextErrors);
        setError(null);
        return;
      }
      const parsed = parseExperienceYears(experienceYearsInput);
      if (parsed.ok) {
        current = { ...current, experienceYears: parsed.years };
        setDraft(current);
      }
      setFieldErrors({});
    }
    const v = validateRegistrationStep(step, current);
    if (!v.ok) {
      setError(messageForRegistrationError(v.message, a));
      return;
    }
    if (step < 3) {
      setStep((step + 1) as Step);
      return;
    }
    const userId = session?.user.id;
    if (!userId) {
      setError(a.errorSignInRequired);
      return;
    }
    if (!slip) {
      setError(a.errorSlipRequired);
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await registerAstrologer(userId, {
        ...current,
        paymentSlipMime: slip.mimeType,
        paymentSlipBase64: slip.base64,
      });
      markPendingAndOpen();
    } catch (err) {
      const code = registrationErrorCode(err);
      if (isAlreadySubmittedCode(code)) {
        if (code === "already_approved") {
          updateProfile({
            astrologerStatus: "approved",
            roles: ["user", "astrologer"],
            primaryRole: "astrologer",
          });
          router.replace("/astrologer");
          return;
        }
        markPendingAndOpen();
        return;
      }
      setError(messageForRegistrationError(code, a));
    } finally {
      setSubmitting(false);
    }
  }

  function markPendingAndOpen() {
    updateProfile({
      astrologerStatus: "pending",
      displayName: draft.displayName.trim(),
      phoneE164: draft.phoneE164.trim() || null,
      email: draft.email.trim() || null,
      roles: ["user", "astrologer"],
      primaryRole: "astrologer",
    });
    router.replace("/astrologer/pending");
  }

  function onBack() {
    setError(null);
    if (step === 1) return;
    setStep((step - 1) as Step);
  }

  const stepTitle =
    step === 1 ? a.stepProfile : step === 2 ? a.stepPayout : a.stepPayment;

  return (
    <AstroScreenChrome
      title={a.registerTitle}
      subtitle={`${a.registerStep(step)} · ${stepTitle}`}
      showLogout={false}
    >
      <ProgressBar step={step} />
      <ScrollView
        style={styles.scrollFlex}
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: 48 + footerPad },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {step === 1 ? (
          <AstroSectionCard title={a.stepProfile}>
            <ProfilePhotoPicker
              label={a.profilePhoto}
              optionalLabel={a.profilePhotoOptional}
              pickLabel={a.profilePhotoPick}
              changeLabel={a.profilePhotoChange}
              previewUri={draft.avatarUrl}
              onChange={(uri) => patch({ avatarUrl: uri })}
            />
            <Field
              label={a.displayName}
              value={draft.displayName}
              onChange={(v) => patch({ displayName: v })}
              error={fieldErrorText(fieldErrors.displayName)}
            />
            <Field
              label={a.phone}
              value={draft.phoneE164}
              onChange={(v) => patch({ phoneE164: v })}
              keyboardType="phone-pad"
              error={fieldErrorText(fieldErrors.phone)}
            />
            <Field
              label={a.email}
              value={draft.email}
              onChange={(v) => patch({ email: v })}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <Field
              label={a.cityRegion}
              value={draft.cityRegion}
              onChange={(v) => patch({ cityRegion: v })}
              error={fieldErrorText(fieldErrors.cityRegion)}
            />
            <Field
              label={a.experienceYears}
              value={experienceYearsInput}
              onChange={(v) => {
                setExperienceYearsInput(v);
                setError(null);
                clearFieldError("experienceYears");
              }}
              keyboardType="number-pad"
              error={fieldErrorText(fieldErrors.experienceYears)}
            />
            <Text style={styles.metricLabel}>{a.specialties}</Text>
            <View style={styles.chipRow}>
              {ASTROLOGER_SPECIALTIES.map((key) => {
                const on = draft.specialties.includes(key);
                return (
                  <Pressable
                    key={key}
                    accessibilityRole="button"
                    onPress={() => toggleSpecialty(key)}
                    style={[styles.chip, on && styles.chipOn]}
                  >
                    <Text style={[styles.chipText, on && styles.chipTextOn]}>
                      {specialtyLabel[key]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            {fieldErrors.specialties ? (
              <Text style={styles.fieldError}>
                {fieldErrorText(fieldErrors.specialties)}
              </Text>
            ) : null}
            <Text style={styles.metricLabel}>{a.languages}</Text>
            <View style={styles.chipRow}>
              {ASTROLOGER_LANGS.map((key) => {
                const on = draft.languages.includes(key);
                return (
                  <Pressable
                    key={key}
                    accessibilityRole="button"
                    onPress={() => toggleLang(key)}
                    style={[styles.chip, on && styles.chipOn]}
                  >
                    <Text style={[styles.chipText, on && styles.chipTextOn]}>
                      {langLabel[key]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            {fieldErrors.languages ? (
              <Text style={styles.fieldError}>
                {fieldErrorText(fieldErrors.languages)}
              </Text>
            ) : null}
            <Field
              label={a.bio}
              value={draft.bio}
              onChange={(v) => patch({ bio: v })}
              placeholder={a.bioPlaceholder}
              multiline
              error={fieldErrorText(fieldErrors.bio)}
            />
          </AstroSectionCard>
        ) : null}

        {step === 2 ? (
          <View style={styles.stack}>
            <AstroSectionCard
              title={a.annualRegistrationFee}
              hint={a.annualRegistrationNote}
            >
              <Text style={styles.feeAmount}>
                {formatMmk(ANNUAL_REGISTRATION_FEE_MMK, locale)} MMK
              </Text>
            </AstroSectionCard>
            <AstroSectionCard title={a.payoutSection}>
              <Text style={styles.metricLabel}>{a.payoutMethod}</Text>
              <View style={styles.chipRow}>
                {PAYOUT_METHODS.map((method) => {
                  const on = draft.payoutMethod === method;
                  return (
                    <Pressable
                      key={method}
                      accessibilityRole="button"
                      onPress={() =>
                        patch({ payoutMethod: method as PayoutMethod })
                      }
                      style={[styles.chip, on && styles.chipOn]}
                    >
                      <Text style={[styles.chipText, on && styles.chipTextOn]}>
                        {methodLabel(method)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <Field
                label={a.payoutAccountName}
                value={draft.payoutAccountName}
                onChange={(v) => patch({ payoutAccountName: v })}
              />
              <Field
                label={a.payoutAccountNumber}
                value={draft.payoutAccountNumber}
                onChange={(v) => patch({ payoutAccountNumber: v })}
                keyboardType="phone-pad"
              />
            </AstroSectionCard>
          </View>
        ) : null}

        {step === 3 ? (
          <View style={styles.stack}>
            <PaymentInstructions
              amountLabel={`${formatMmk(ANNUAL_REGISTRATION_FEE_MMK, locale)} MMK`}
              copy={{
                title: pay.paymentTitle,
                methods: pay.paymentMethods,
                paymentMethodLabel: pay.paymentMethodLabel,
                accountNameLabel: pay.accountNameLabel,
                walletLabel: pay.walletLabel,
                temporaryNote: pay.temporaryNote,
                noQrNote: pay.noQrNote,
              }}
            />
            <Text style={styles.metricLabel}>{a.regPaymentMethod}</Text>
            <View style={styles.chipRow}>
              {REGISTRATION_PAYMENT_METHODS.map((method) => {
                const on = draft.registrationPaymentMethod === method;
                return (
                  <Pressable
                    key={method}
                    accessibilityRole="button"
                    onPress={() =>
                      patch({
                        registrationPaymentMethod:
                          method as RegistrationPaymentMethod,
                      })
                    }
                    style={[styles.chip, on && styles.chipOn]}
                  >
                    <Text style={[styles.chipText, on && styles.chipTextOn]}>
                      {methodLabel(method)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <Field
              label={pay.transactionId}
              value={draft.paymentTransactionId}
              onChange={(v) => patch({ paymentTransactionId: v })}
              autoCapitalize="none"
            />
            <SlipPicker
              label={pay.slipUpload}
              hint={pay.slipHint}
              value={slip}
              onChange={(next) => {
                setSlip(next);
                setError(null);
              }}
              onError={(code) => setError(messageForRegistrationError(code, a))}
            />
            <Text style={styles.note}>
              {pay.walletLabel}: {T1_ASTRO_RECEIVING_WALLET}
            </Text>
            <View
              collapsable={false}
              style={styles.payoutTermsBox}
              testID="payout-terms-box"
            >
              <Text style={styles.payoutTermsTitle}>{a.payoutTermsTitle}</Text>
              <Text style={styles.payoutTermsBody}>{a.payoutTermsBody}</Text>
            </View>
          </View>
        ) : null}
      </ScrollView>

      {step === 3 ? (
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{
            checked: draft.acceptedTermsAndCommission,
          }}
          onPress={() =>
            patch({
              acceptedTermsAndCommission: !draft.acceptedTermsAndCommission,
            })
          }
          style={styles.termsRow}
        >
          <View
            style={[
              styles.checkbox,
              draft.acceptedTermsAndCommission && styles.checkboxOn,
            ]}
          >
            {draft.acceptedTermsAndCommission ? (
              <Text style={styles.checkboxMark}>✓</Text>
            ) : null}
          </View>
          <Text style={styles.termsText}>{a.termsCheckbox}</Text>
        </Pressable>
      ) : null}

      {error && step !== 1 ? (
        <Text style={styles.errorFooter}>{error}</Text>
      ) : null}

      <View style={[styles.navRow, { paddingBottom: footerPad }]}>
        {step > 1 ? (
          <Pressable
            accessibilityRole="button"
            onPress={onBack}
            style={styles.secondaryBtn}
            disabled={submitting}
          >
            <Text style={styles.secondaryBtnText}>{a.back}</Text>
          </Pressable>
        ) : (
          <Pressable
            accessibilityRole="button"
            onPress={logout}
            style={styles.secondaryBtn}
            disabled={submitting}
          >
            <Text style={styles.secondaryBtnText}>{a.logout}</Text>
          </Pressable>
        )}
        <Pressable
          accessibilityRole="button"
          onPress={() => void onNext()}
          style={[styles.primaryBtn, submitting && styles.primaryBtnDisabled]}
          disabled={submitting}
        >
          <Text style={styles.primaryBtnText}>
            {submitting
              ? a.submitting
              : step === 3
                ? a.submitRegister
                : a.next}
          </Text>
        </Pressable>
      </View>
    </AstroScreenChrome>
  );
}

function ProgressBar({ step }: { step: Step }) {
  return (
    <View style={styles.progressTrack} accessibilityRole="progressbar">
      {[1, 2, 3].map((n) => (
        <View
          key={n}
          style={[styles.progressSeg, n <= step && styles.progressSegOn]}
        />
      ))}
    </View>
  );
}

function methodLabel(method: string): string {
  switch (method) {
    case "kbzpay":
      return "KBZPay";
    case "wavepay":
      return "WavePay";
    case "ayapay":
      return "AYAPay";
    case "mmqr":
      return "MMQR";
    case "bank":
      return "Bank";
    default:
      return method;
  }
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  multiline,
  keyboardType,
  autoCapitalize,
  error,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  multiline?: boolean;
  keyboardType?: "default" | "phone-pad" | "email-address" | "number-pad";
  autoCapitalize?: "none" | "sentences";
  error?: string;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.metricLabel}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        multiline={multiline}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        caretHidden={false}
        cursorColor={colors.navy}
        selectionColor={colors.goldSoft}
        underlineColorAndroid="transparent"
        style={[
          styles.input,
          multiline && styles.inputMulti,
          error ? styles.inputError : null,
        ]}
      />
      {error ? <Text style={styles.fieldError}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  progressTrack: {
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  progressSeg: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#D9DFE8",
  },
  progressSegOn: {
    backgroundColor: colors.gold,
  },
  scrollFlex: {
    flex: 1,
  },
  scroll: {
    padding: 16,
    paddingBottom: 48,
    gap: 12,
  },
  stack: {
    gap: 12,
  },
  field: {
    gap: 4,
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.4,
    color: colors.muted,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: colors.ink,
    backgroundColor: "#FBFCFF",
    fontSize: 15,
    lineHeight: 22,
  },
  inputError: {
    borderColor: "#9B1C1C",
  },
  fieldError: {
    color: "#9B1C1C",
    fontWeight: "700",
    fontSize: 12,
    lineHeight: 18,
  },
  inputMulti: {
    minHeight: 88,
    textAlignVertical: "top",
    paddingTop: 10,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "#EEF1F6",
    borderWidth: 1,
    borderColor: "transparent",
  },
  chipOn: {
    backgroundColor: colors.navy,
    borderColor: colors.gold,
  },
  chipText: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: "700",
    color: colors.muted,
  },
  chipTextOn: {
    color: colors.gold,
  },
  note: {
    fontSize: 12,
    lineHeight: 17,
    color: colors.muted,
  },
  feeAmount: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.gold,
  },
  termsRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginHorizontal: 16,
    marginTop: 8,
    padding: 12,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: colors.navy,
    marginTop: 2,
  },
  checkboxOn: {
    backgroundColor: colors.gold,
    borderColor: colors.navy,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxMark: {
    color: colors.navy,
    fontWeight: "900",
    fontSize: 14,
    lineHeight: 16,
  },
  payoutTermsBox: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 8,
    flexShrink: 0,
  },
  payoutTermsTitle: {
    fontSize: 15,
    lineHeight: 24,
    fontWeight: "800",
    color: colors.navy,
  },
  payoutTermsBody: {
    fontSize: 13,
    lineHeight: 22,
    color: colors.ink,
  },
  termsText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 22,
    color: colors.ink,
    fontWeight: "600",
  },
  error: {
    color: "#9B1C1C",
    fontWeight: "700",
    fontSize: 13,
  },
  errorFooter: {
    color: "#9B1C1C",
    fontWeight: "700",
    fontSize: 13,
    marginHorizontal: 16,
    marginTop: 8,
  },
  navRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    marginTop: 8,
    marginHorizontal: 16,
    paddingTop: 4,
    minHeight: 48,
    flexShrink: 0,
  },
  secondaryBtn: {
    height: 48,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: "#EEF1F6",
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryBtnText: {
    fontWeight: "800",
    fontSize: 15,
    lineHeight: 22,
    color: colors.navy,
  },
  primaryBtn: {
    height: 48,
    paddingHorizontal: 20,
    borderRadius: 8,
    backgroundColor: colors.navy,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnDisabled: {
    opacity: 0.6,
  },
  primaryBtnText: {
    fontWeight: "800",
    fontSize: 15,
    lineHeight: 22,
    color: colors.gold,
  },
});
