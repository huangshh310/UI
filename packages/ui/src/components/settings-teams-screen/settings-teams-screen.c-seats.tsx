"use client";

import { Calendar, Users } from "lucide-react";
import {
  computeSettingsTeamsPercent,
  formatSettingsTeamsNumber,
  resolveSettingsTeamsSeatTone,
} from "./settings-teams-screen.a-model.js";
import type {
  SettingsTeamsScreenLabels,
  SettingsTeamsSeatSummary,
  SettingsTeamsSeatTone,
} from "./settings-teams-screen.types.js";
import {
  settingsTeamsBadgeVariants,
  settingsTeamsCardClass,
  settingsTeamsProgressFillVariants,
} from "./settings-teams-screen.variants.js";

interface TeamsSeatsSummaryHeaderProps {
  seatSummary: SettingsTeamsSeatSummary;
  usedText: string;
  totalText: string;
  remainingText: string;
  pendingOverride: number;
  labels: SettingsTeamsScreenLabels;
  formatValue?: (value: number) => string;
}

const TeamsSeatsSummaryHeader = ({
  seatSummary,
  usedText,
  totalText,
  remainingText,
  pendingOverride,
  labels,
  formatValue,
}: TeamsSeatsSummaryHeaderProps) => (
  <div className="flex flex-wrap items-start justify-between gap-3">
    <div className="flex items-start gap-2.5">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-info">
        <Users className="size-4" aria-hidden="true" />
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="m-0 text-sm font-semibold text-foreground">{labels.seatsTitle}</h2>
          {seatSummary.planName && (
            <span className={settingsTeamsBadgeVariants({ tone: "muted" })}>
              {seatSummary.planName}
            </span>
          )}
          {pendingOverride > 0 && (
            <span className={settingsTeamsBadgeVariants({ tone: "warning" })}>
              {labels.seatsPendingBadge(formatSettingsTeamsNumber(pendingOverride, formatValue))}
            </span>
          )}
        </div>
        <p className="m-0 text-xs text-muted-foreground">
          {labels.seatsRemainingText(remainingText)}
        </p>
      </div>
    </div>
    <div className="flex flex-col items-start gap-0.5 @[640px]:items-end">
      <span className="font-mono text-sm font-semibold text-foreground">
        {labels.seatsUsageText(usedText, totalText)}
      </span>
      {seatSummary.renewDate && (
        <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
          <Calendar className="size-3 shrink-0" aria-hidden="true" />
          {labels.seatsRenewPrefix(seatSummary.renewDate)}
        </span>
      )}
    </div>
  </div>
);

const TeamsSeatsProgressBar = ({
  percent,
  tone,
  label,
}: {
  percent: number;
  tone: SettingsTeamsSeatTone;
  label: string;
}) => (
  <div className="relative h-2 w-full overflow-hidden rounded-full bg-muted">
    <progress aria-label={label} value={percent} max={100} className="sr-only" />
    <div
      aria-hidden="true"
      className={settingsTeamsProgressFillVariants({ tone })}
      style={{ width: `${percent}%` }}
    />
  </div>
);

export interface SettingsTeamsSeatsCardProps {
  seatSummary?: SettingsTeamsSeatSummary;
  usedOverride: number;
  pendingOverride: number;
  labels: SettingsTeamsScreenLabels;
  formatValue?: (value: number) => string;
}

export const SettingsTeamsSeatsCard = ({
  seatSummary,
  usedOverride,
  pendingOverride,
  labels,
  formatValue,
}: SettingsTeamsSeatsCardProps) => {
  if (!seatSummary) return null;
  const used = Math.max(0, usedOverride);
  const total = Math.max(0, seatSummary.total);
  const remaining = Math.max(0, total - used);
  const percent = computeSettingsTeamsPercent(used, total);

  return (
    <section data-slot="settings-teams-seats-card" className={settingsTeamsCardClass}>
      <TeamsSeatsSummaryHeader
        seatSummary={seatSummary}
        usedText={formatSettingsTeamsNumber(used, formatValue)}
        totalText={formatSettingsTeamsNumber(total, formatValue)}
        remainingText={formatSettingsTeamsNumber(remaining, formatValue)}
        pendingOverride={pendingOverride}
        labels={labels}
        formatValue={formatValue}
      />
      <TeamsSeatsProgressBar
        percent={percent}
        tone={resolveSettingsTeamsSeatTone(percent)}
        label={labels.seatsTitle}
      />
    </section>
  );
};
