"use client";

import { Check, KeyRound } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import {
  formatSettingsProfileNumber,
  resolveSettingsProfilePasswordErrorMessage,
  validateSettingsProfilePassword,
} from "./settings-profile-screen.a-model.js";
import type {
  SettingsProfilePasswordPolicy,
  SettingsProfilePasswordUpdatePayload,
  SettingsProfileScreenLabels,
} from "./settings-profile-screen.types.js";
import {
  settingsProfileCardClass,
  settingsProfileInputClass,
  settingsProfilePrimaryBtnClass,
  settingsProfileRowClass,
} from "./settings-profile-screen.variants.js";

const ProfilePasswordField = ({
  label,
  value,
  placeholder,
  autoComplete,
  onChange,
}: {
  label: string;
  value: string;
  placeholder: string;
  autoComplete: "current-password" | "new-password";
  onChange: (value: string) => void;
}) => {
  const inputId = useId();
  return (
    <div className={settingsProfileRowClass}>
      <label htmlFor={inputId} className="text-xs font-medium text-foreground">
        {label}
      </label>
      <input
        id={inputId}
        type="password"
        autoComplete={autoComplete}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={settingsProfileInputClass}
      />
    </div>
  );
};

const useProfilePasswordForm = (
  minLength: number,
  labels: SettingsProfileScreenLabels,
  formatValue: ((value: number) => string) | undefined,
  onUpdatePassword: (payload: SettingsProfilePasswordUpdatePayload) => void,
) => {
  const [draft, setDraft] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [errorMessage, setErrorMessage] = useState("");
  const [updated, setUpdated] = useState(false);

  const patch = (next: Partial<typeof draft>) => {
    setDraft((prev) => ({ ...prev, ...next }));
    setErrorMessage("");
    setUpdated(false);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errorCode = validateSettingsProfilePassword({ ...draft, minLength });
    if (errorCode) {
      setErrorMessage(
        resolveSettingsProfilePasswordErrorMessage(errorCode, minLength, labels, formatValue),
      );
      setUpdated(false);
      return;
    }
    setErrorMessage("");
    onUpdatePassword({
      currentPassword: draft.currentPassword,
      newPassword: draft.newPassword,
    });
    setDraft({ currentPassword: "", newPassword: "", confirmPassword: "" });
    setUpdated(true);
  };

  return { draft, errorMessage, updated, patch, handleSubmit };
};

const ProfilePasswordHeader = ({
  lastChangedAt,
  labels,
}: {
  lastChangedAt?: string;
  labels: SettingsProfileScreenLabels;
}) => (
  <div className="flex flex-wrap items-start justify-between gap-2">
    <div className="flex items-start gap-2.5">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-info">
        <KeyRound className="size-4" aria-hidden="true" />
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <h2 className="m-0 text-sm font-semibold text-foreground">{labels.passwordSectionTitle}</h2>
        <p className="m-0 text-xs text-muted-foreground">{labels.passwordSectionDescription}</p>
      </div>
    </div>
    {lastChangedAt && (
      <span className="text-[11px] text-muted-foreground">
        {labels.passwordLastChangedPrefix(lastChangedAt)}
      </span>
    )}
  </div>
);

const ProfilePasswordFooter = ({
  errorMessage,
  updated,
  hintText,
  labels,
}: {
  errorMessage: string;
  updated: boolean;
  hintText: string;
  labels: SettingsProfileScreenLabels;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
    <div className="min-h-4 text-xs text-muted-foreground">
      {errorMessage ? (
        <span role="alert" className="text-destructive">
          {errorMessage}
        </span>
      ) : updated ? (
        <span className="inline-flex items-center gap-1 text-success">
          <Check className="size-3.5" aria-hidden="true" />
          {labels.passwordUpdatedHint}
        </span>
      ) : (
        <span>{hintText}</span>
      )}
    </div>
    <button
      type="submit"
      data-slot="settings-profile-update-password"
      className={settingsProfilePrimaryBtnClass}
    >
      {labels.updatePasswordAction}
    </button>
  </div>
);

const ProfilePasswordFieldset = ({
  draft,
  labels,
  onPatch,
}: {
  draft: { currentPassword: string; newPassword: string; confirmPassword: string };
  labels: SettingsProfileScreenLabels;
  onPatch: (
    next: Partial<{ currentPassword: string; newPassword: string; confirmPassword: string }>,
  ) => void;
}) => (
  <fieldset className="m-0 flex flex-col gap-4 border-0 p-0">
    <legend className="sr-only">{labels.passwordFieldsetLegend}</legend>
    <ProfilePasswordField
      label={labels.currentPasswordLabel}
      value={draft.currentPassword}
      placeholder={labels.currentPasswordPlaceholder}
      autoComplete="current-password"
      onChange={(currentPassword) => onPatch({ currentPassword })}
    />
    <ProfilePasswordField
      label={labels.newPasswordLabel}
      value={draft.newPassword}
      placeholder={labels.newPasswordPlaceholder}
      autoComplete="new-password"
      onChange={(newPassword) => onPatch({ newPassword })}
    />
    <ProfilePasswordField
      label={labels.confirmPasswordLabel}
      value={draft.confirmPassword}
      placeholder={labels.confirmPasswordPlaceholder}
      autoComplete="new-password"
      onChange={(confirmPassword) => onPatch({ confirmPassword })}
    />
  </fieldset>
);

export interface SettingsProfilePasswordSectionProps {
  passwordPolicy?: SettingsProfilePasswordPolicy;
  labels: SettingsProfileScreenLabels;
  formatValue?: (value: number) => string;
  onUpdatePassword: (payload: SettingsProfilePasswordUpdatePayload) => void;
}

export const SettingsProfilePasswordSection = ({
  passwordPolicy,
  labels,
  formatValue,
  onUpdatePassword,
}: SettingsProfilePasswordSectionProps) => {
  const minLength = passwordPolicy?.minLength ?? 8;
  const { draft, errorMessage, updated, patch, handleSubmit } = useProfilePasswordForm(
    minLength,
    labels,
    formatValue,
    onUpdatePassword,
  );
  if (!passwordPolicy) return null;

  const hintText = labels.passwordMinLengthHint(
    formatSettingsProfileNumber(minLength, formatValue),
  );

  return (
    <section data-slot="settings-profile-password-section" className={settingsProfileCardClass}>
      <ProfilePasswordHeader lastChangedAt={passwordPolicy.lastChangedAt} labels={labels} />
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <ProfilePasswordFieldset draft={draft} labels={labels} onPatch={patch} />
        <ProfilePasswordFooter
          errorMessage={errorMessage}
          updated={updated}
          hintText={hintText}
          labels={labels}
        />
      </form>
    </section>
  );
};
