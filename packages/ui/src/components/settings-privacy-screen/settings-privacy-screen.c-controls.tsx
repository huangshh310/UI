"use client";

import {
  ExternalLink,
  Globe,
  LogOut,
  MapPin,
  Monitor,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import {
  formatSettingsPrivacyNumber,
  isSafeSettingsPrivacyHref,
} from "./settings-privacy-screen.a-model.js";
import type {
  SettingsPrivacyDeviceKind,
  SettingsPrivacyPreferenceItem,
  SettingsPrivacyScreenLabels,
  SettingsPrivacySessionItem,
} from "./settings-privacy-screen.types.js";
import {
  settingsPrivacyBadgeVariants,
  settingsPrivacyCardClass,
  settingsPrivacyDangerGhostBtnClass,
  settingsPrivacySwitchThumbVariants,
  settingsPrivacySwitchTrackVariants,
} from "./settings-privacy-screen.variants.js";

const renderPrivacyDeviceIcon = (kind?: SettingsPrivacyDeviceKind) => {
  if (kind === "mobile") return <Smartphone className="size-4" aria-hidden="true" />;
  if (kind === "web") return <Globe className="size-4" aria-hidden="true" />;
  return <Monitor className="size-4" aria-hidden="true" />;
};

const PrivacyPreferenceMeta = ({
  impactNote,
  policyHref,
  policyLinkLabel,
}: {
  impactNote?: string;
  policyHref?: string;
  policyLinkLabel: string;
}) => {
  const safeHref = isSafeSettingsPrivacyHref(policyHref) ? policyHref : undefined;
  if (!impactNote && !safeHref) return null;

  return (
    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
      {impactNote && <span>{impactNote}</span>}
      {safeHref && (
        <a
          href={safeHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-info underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <span>{policyLinkLabel}</span>
          <ExternalLink className="size-3" aria-hidden="true" />
        </a>
      )}
    </div>
  );
};

const PrivacyPreferenceRow = ({
  item,
  labels,
  onToggle,
}: {
  item: SettingsPrivacyPreferenceItem;
  labels: SettingsPrivacyScreenLabels;
  onToggle: () => void;
}) => (
  <li
    data-slot="settings-privacy-preference-row"
    data-preference-id={item.id}
    className="flex items-start justify-between gap-3 rounded-xl border border-border bg-background p-3.5"
  >
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-foreground">{item.title}</span>
        <span
          className={settingsPrivacyBadgeVariants({ tone: item.enabled ? "success" : "muted" })}
        >
          {item.enabled ? labels.enabledBadge : labels.disabledBadge}
        </span>
      </div>
      {item.description && (
        <p className="m-0 text-xs leading-relaxed text-muted-foreground">{item.description}</p>
      )}
      <PrivacyPreferenceMeta
        impactNote={item.impactNote}
        policyHref={item.policyHref}
        policyLinkLabel={labels.policyLinkLabel}
      />
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={item.enabled}
      aria-label={item.title}
      onClick={onToggle}
      className={settingsPrivacySwitchTrackVariants({ checked: item.enabled })}
    >
      <span className={settingsPrivacySwitchThumbVariants({ checked: item.enabled })} />
    </button>
  </li>
);

export interface SettingsPrivacyPreferencesSectionProps {
  preferences: readonly SettingsPrivacyPreferenceItem[];
  labels: SettingsPrivacyScreenLabels;
  onTogglePreference: (preferenceId: string, enabled: boolean) => void;
}

export const SettingsPrivacyPreferencesSection = ({
  preferences,
  labels,
  onTogglePreference,
}: SettingsPrivacyPreferencesSectionProps) => {
  if (preferences.length === 0) return null;

  return (
    <section data-slot="settings-privacy-preferences-section" className={settingsPrivacyCardClass}>
      <div className="flex items-start gap-2.5">
        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-info">
          <ShieldCheck className="size-4" aria-hidden="true" />
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="m-0 text-sm font-semibold text-foreground">
            {labels.preferencesSectionTitle}
          </h2>
          <p className="m-0 text-xs text-muted-foreground">
            {labels.preferencesSectionDescription}
          </p>
        </div>
      </div>
      <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
        {preferences.map((item) => (
          <PrivacyPreferenceRow
            key={item.id}
            item={item}
            labels={labels}
            onToggle={() => onTogglePreference(item.id, !item.enabled)}
          />
        ))}
      </ul>
    </section>
  );
};

const PrivacySessionMeta = ({
  session,
  labels,
}: {
  session: SettingsPrivacySessionItem;
  labels: SettingsPrivacyScreenLabels;
}) => (
  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-muted-foreground">
    {session.platform && <span>{session.platform}</span>}
    <span className="inline-flex items-center gap-1">
      <MapPin className="size-3 shrink-0" aria-hidden="true" />
      {session.location}
    </span>
    {session.ipAddress && <span className="font-mono">{session.ipAddress}</span>}
    <span>{labels.lastActivePrefix(session.lastActiveAt)}</span>
  </div>
);

const PrivacySessionRow = ({
  session,
  labels,
  onRevoke,
}: {
  session: SettingsPrivacySessionItem;
  labels: SettingsPrivacyScreenLabels;
  onRevoke: () => void;
}) => (
  <li
    data-slot="settings-privacy-session-row"
    data-session-id={session.id}
    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background p-3"
  >
    <div className="flex min-w-0 items-start gap-2.5">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
        {renderPrivacyDeviceIcon(session.deviceKind)}
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-foreground">{session.device}</span>
          {session.current && (
            <span className={settingsPrivacyBadgeVariants({ tone: "success" })}>
              {labels.currentSessionBadge}
            </span>
          )}
        </div>
        <PrivacySessionMeta session={session} labels={labels} />
      </div>
    </div>
    {!session.current && (
      <button
        type="button"
        aria-label={labels.revokeSessionAriaLabel(session.device)}
        onClick={onRevoke}
        className={settingsPrivacyDangerGhostBtnClass}
      >
        <LogOut className="size-3.5" aria-hidden="true" />
        {labels.revokeSessionAction}
      </button>
    )}
  </li>
);

export interface SettingsPrivacySessionsSectionProps {
  sessions: readonly SettingsPrivacySessionItem[];
  labels: SettingsPrivacyScreenLabels;
  formatValue?: (value: number) => string;
  onRevokeSession: (sessionId: string) => void;
}

export const SettingsPrivacySessionsSection = ({
  sessions,
  labels,
  formatValue,
  onRevokeSession,
}: SettingsPrivacySessionsSectionProps) => (
  <section data-slot="settings-privacy-sessions-section" className={settingsPrivacyCardClass}>
    <div className="flex flex-wrap items-start justify-between gap-2">
      <div className="flex flex-col gap-0.5">
        <h2 className="m-0 text-sm font-semibold text-foreground">{labels.sessionsSectionTitle}</h2>
        <p className="m-0 text-xs text-muted-foreground">{labels.sessionsSectionDescription}</p>
      </div>
      <span className="inline-flex shrink-0 items-center rounded-full bg-secondary px-2.5 py-0.5 font-mono text-[11px] font-medium text-secondary-foreground">
        {labels.sessionsCount(formatSettingsPrivacyNumber(sessions.length, formatValue))}
      </span>
    </div>
    {sessions.length === 0 ? (
      <p className="m-0 rounded-xl border border-dashed border-border bg-muted/40 p-4 text-center text-xs text-muted-foreground">
        {labels.sessionsEmpty}
      </p>
    ) : (
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {sessions.map((session) => (
          <PrivacySessionRow
            key={session.id}
            session={session}
            labels={labels}
            onRevoke={() => onRevokeSession(session.id)}
          />
        ))}
      </ul>
    )}
  </section>
);
