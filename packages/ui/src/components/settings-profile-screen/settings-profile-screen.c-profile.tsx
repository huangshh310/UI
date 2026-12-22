"use client";

import { cn } from "@matt-ui/utils";
import { Check, UserRound } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import {
  isSafeSettingsProfileHref,
  isValidSettingsProfileEmail,
  normalizeSettingsProfileInitials,
} from "./settings-profile-screen.a-model.js";
import type {
  SettingsProfileBasicInfo,
  SettingsProfileSavePayload,
  SettingsProfileScreenLabels,
} from "./settings-profile-screen.types.js";
import {
  settingsProfileBadgeVariants,
  settingsProfileCardClass,
  settingsProfileInputClass,
  settingsProfilePrimaryBtnClass,
  settingsProfileRowClass,
} from "./settings-profile-screen.variants.js";

const ProfileAvatarPreview = ({
  avatarUrl,
  fullName,
  initials,
}: {
  avatarUrl?: string;
  fullName: string;
  initials: string;
}) => {
  const safeAvatarUrl = isSafeSettingsProfileHref(avatarUrl) ? avatarUrl : undefined;
  if (safeAvatarUrl) {
    return (
      <img
        src={safeAvatarUrl}
        alt={fullName}
        className="size-10 shrink-0 rounded-full border border-border object-cover"
      />
    );
  }
  return (
    <span
      data-slot="settings-profile-avatar-preview"
      aria-hidden="true"
      className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-primary font-mono text-xs font-semibold text-primary-foreground"
    >
      {normalizeSettingsProfileInitials(initials, fullName)}
    </span>
  );
};

const ProfileAvatarRow = ({
  initials,
  fullName,
  avatarUrl,
  labels,
  onChange,
}: {
  initials: string;
  fullName: string;
  avatarUrl?: string;
  labels: SettingsProfileScreenLabels;
  onChange: (value: string) => void;
}) => {
  const inputId = useId();
  return (
    <div className={settingsProfileRowClass}>
      <div className="flex flex-col gap-0.5">
        <label htmlFor={inputId} className="text-xs font-medium text-foreground">
          {labels.avatarFieldLabel}
        </label>
        <p className="m-0 text-[11px] text-muted-foreground">{labels.avatarFieldHint}</p>
      </div>
      <div className="flex items-center gap-3">
        <ProfileAvatarPreview avatarUrl={avatarUrl} fullName={fullName} initials={initials} />
        <input
          id={inputId}
          type="text"
          maxLength={2}
          value={initials}
          placeholder={labels.avatarInitialsPlaceholder}
          onChange={(event) => onChange(event.target.value)}
          className={cn(settingsProfileInputClass, "max-w-36 font-mono uppercase")}
        />
      </div>
    </div>
  );
};

const ProfileFieldRow = ({
  label,
  value,
  placeholder,
  type = "text",
  badge,
  onChange,
}: {
  label: string;
  value: string;
  placeholder: string;
  type?: "text" | "email";
  badge?: string;
  onChange: (value: string) => void;
}) => {
  const inputId = useId();
  return (
    <div className={settingsProfileRowClass}>
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor={inputId} className="text-xs font-medium text-foreground">
          {label}
        </label>
        {badge && (
          <span className={settingsProfileBadgeVariants({ tone: "success" })}>{badge}</span>
        )}
      </div>
      <input
        id={inputId}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={settingsProfileInputClass}
      />
    </div>
  );
};

const validateProfileBasicInput = (
  fullName: string,
  email: string,
  labels: SettingsProfileScreenLabels,
): string => {
  if (!fullName.trim()) return labels.profileNameRequiredError;
  if (!isValidSettingsProfileEmail(email)) return labels.profileEmailInvalidError;
  return "";
};

const useProfileBasicForm = (
  profile: SettingsProfileBasicInfo | undefined,
  labels: SettingsProfileScreenLabels,
  onSaveProfile: (payload: SettingsProfileSavePayload) => void,
) => {
  const [draft, setDraft] = useState({
    avatarInitials: profile?.avatarInitials ?? "",
    fullName: profile?.fullName ?? "",
    roleTitle: profile?.roleTitle ?? "",
    email: profile?.email ?? "",
  });
  const [saved, setSaved] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const patch = (next: Partial<typeof draft>) => {
    setDraft((prev) => ({ ...prev, ...next }));
    setSaved(false);
    setErrorMessage("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const error = validateProfileBasicInput(draft.fullName, draft.email, labels);
    if (error) {
      setErrorMessage(error);
      setSaved(false);
      return;
    }
    const normalizedInitials = normalizeSettingsProfileInitials(
      draft.avatarInitials,
      draft.fullName.trim(),
    );
    setDraft((prev) => ({ ...prev, avatarInitials: normalizedInitials }));
    setErrorMessage("");
    onSaveProfile({
      avatarInitials: normalizedInitials,
      fullName: draft.fullName.trim(),
      roleTitle: draft.roleTitle.trim(),
      email: draft.email.trim(),
    });
    setSaved(true);
  };

  return { draft, saved, errorMessage, patch, handleSubmit };
};

const ProfileBasicSectionHeader = ({ labels }: { labels: SettingsProfileScreenLabels }) => (
  <div className="flex items-start gap-2.5">
    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-info">
      <UserRound className="size-4" aria-hidden="true" />
    </span>
    <div className="flex min-w-0 flex-col gap-0.5">
      <h2 className="m-0 text-sm font-semibold text-foreground">{labels.profileSectionTitle}</h2>
      <p className="m-0 text-xs text-muted-foreground">{labels.profileSectionDescription}</p>
    </div>
  </div>
);

const ProfileBasicFooter = ({
  errorMessage,
  saved,
  labels,
}: {
  errorMessage: string;
  saved: boolean;
  labels: SettingsProfileScreenLabels;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
    <div className="min-h-4 text-xs">
      {errorMessage && (
        <span role="alert" className="text-destructive">
          {errorMessage}
        </span>
      )}
      {!errorMessage && saved && (
        <span className="inline-flex items-center gap-1 text-success">
          <Check className="size-3.5" aria-hidden="true" />
          {labels.profileSavedHint}
        </span>
      )}
    </div>
    <button
      type="submit"
      data-slot="settings-profile-save-basic"
      className={settingsProfilePrimaryBtnClass}
    >
      {labels.saveProfileAction}
    </button>
  </div>
);

export interface SettingsProfileBasicSectionProps {
  profile?: SettingsProfileBasicInfo;
  labels: SettingsProfileScreenLabels;
  onSaveProfile: (payload: SettingsProfileSavePayload) => void;
}

export const SettingsProfileBasicSection = ({
  profile,
  labels,
  onSaveProfile,
}: SettingsProfileBasicSectionProps) => {
  const { draft, saved, errorMessage, patch, handleSubmit } = useProfileBasicForm(
    profile,
    labels,
    onSaveProfile,
  );
  if (!profile) return null;

  return (
    <section data-slot="settings-profile-basic-section" className={settingsProfileCardClass}>
      <ProfileBasicSectionHeader labels={labels} />
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <fieldset className="m-0 flex flex-col gap-4 border-0 p-0">
          <legend className="sr-only">{labels.profileFieldsetLegend}</legend>
          <ProfileAvatarRow
            initials={draft.avatarInitials}
            fullName={draft.fullName}
            avatarUrl={profile.avatarUrl}
            labels={labels}
            onChange={(avatarInitials) => patch({ avatarInitials })}
          />
          <ProfileFieldRow
            label={labels.fullNameFieldLabel}
            value={draft.fullName}
            placeholder={labels.fullNamePlaceholder}
            onChange={(fullName) => patch({ fullName })}
          />
          <ProfileFieldRow
            label={labels.roleTitleFieldLabel}
            value={draft.roleTitle}
            placeholder={labels.roleTitlePlaceholder}
            onChange={(roleTitle) => patch({ roleTitle })}
          />
          <ProfileFieldRow
            label={labels.emailFieldLabel}
            value={draft.email}
            type="email"
            placeholder={labels.emailPlaceholder}
            badge={profile.emailVerified ? labels.emailVerifiedBadge : undefined}
            onChange={(email) => patch({ email })}
          />
        </fieldset>
        <ProfileBasicFooter errorMessage={errorMessage} saved={saved} labels={labels} />
      </form>
    </section>
  );
};
