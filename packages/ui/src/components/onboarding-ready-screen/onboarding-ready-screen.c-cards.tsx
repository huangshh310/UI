"use client";

import { LifeBuoy, MessageSquareText } from "lucide-react";
import {
  ReadyBrandCard,
  ReadyFieldTile,
  ReadySourcesCard,
  ReadySummaryCardShell,
} from "./onboarding-ready-screen.c-cards-base.js";
import type {
  OnboardingReadyBrandSummary,
  OnboardingReadyHandoffSummary,
  OnboardingReadyScreenLabels,
  OnboardingReadySectionId,
  OnboardingReadySourceItem,
  OnboardingReadyToneSummary,
} from "./onboarding-ready-screen.types.js";

const ReadyToneCard = ({
  tone,
  labels,
  onEdit,
}: {
  tone?: OnboardingReadyToneSummary;
  labels: OnboardingReadyScreenLabels;
  onEdit?: (sectionId: OnboardingReadySectionId) => void;
}) => (
  <ReadySummaryCardShell
    sectionId="tone"
    icon={<MessageSquareText className="size-4" aria-hidden="true" />}
    title={labels.toneCardTitle}
    description={labels.toneCardDescription}
    labels={labels}
    onEdit={onEdit}
  >
    {!tone ? (
      <p className="m-0 text-xs text-muted-foreground">{labels.toneEmptyHint}</p>
    ) : (
      <div className="flex flex-col gap-3">
        <dl className="m-0 grid grid-cols-1 gap-2.5 text-xs @[420px]:grid-cols-3">
          <ReadyFieldTile label={labels.toneAssistantField} value={tone.assistantName} />
          <ReadyFieldTile label={labels.toneStyleField} value={tone.toneLabel} />
          <ReadyFieldTile label={labels.toneLengthField} value={tone.lengthLabel} />
        </dl>
        {tone.styleNote && (
          <p className="m-0 rounded-xl border border-border bg-muted/40 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
            {tone.styleNote}
          </p>
        )}
      </div>
    )}
  </ReadySummaryCardShell>
);

const ReadyHandoffCard = ({
  handoff,
  labels,
  onEdit,
}: {
  handoff?: OnboardingReadyHandoffSummary;
  labels: OnboardingReadyScreenLabels;
  onEdit?: (sectionId: OnboardingReadySectionId) => void;
}) => (
  <ReadySummaryCardShell
    sectionId="handoff"
    icon={<LifeBuoy className="size-4" aria-hidden="true" />}
    title={labels.handoffCardTitle}
    description={labels.handoffCardDescription}
    labels={labels}
    onEdit={onEdit}
  >
    {!handoff ? (
      <p className="m-0 text-xs text-muted-foreground">{labels.handoffEmptyHint}</p>
    ) : (
      <div className="flex flex-col gap-3">
        <dl className="m-0 grid grid-cols-2 gap-2.5 text-xs">
          <ReadyFieldTile label={labels.handoffTargetField} value={handoff.targetName} />
          <ReadyFieldTile
            label={labels.handoffSlaField}
            value={handoff.sla ?? handoff.fallbackChannel ?? "—"}
            mono
          />
        </dl>
        {handoff.triggers && handoff.triggers.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <span className="text-[11px] text-muted-foreground">{labels.handoffTriggersField}</span>
            <div className="flex flex-wrap gap-1.5">
              {handoff.triggers.map((trigger) => (
                <span
                  key={trigger}
                  className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-foreground"
                >
                  {trigger}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    )}
  </ReadySummaryCardShell>
);

export interface OnboardingReadySummaryGridProps {
  sources: readonly OnboardingReadySourceItem[];
  brand?: OnboardingReadyBrandSummary;
  tone?: OnboardingReadyToneSummary;
  handoff?: OnboardingReadyHandoffSummary;
  labels: OnboardingReadyScreenLabels;
  formatValue?: (value: number) => string;
  onEditSection?: (sectionId: OnboardingReadySectionId) => void;
}

export const OnboardingReadySummaryGrid = ({
  sources,
  brand,
  tone,
  handoff,
  labels,
  formatValue,
  onEditSection,
}: OnboardingReadySummaryGridProps) => (
  <div
    data-slot="onboarding-ready-summary-grid"
    className="grid grid-cols-1 gap-4 @[820px]:grid-cols-2"
  >
    <ReadySourcesCard
      sources={sources}
      labels={labels}
      formatValue={formatValue}
      onEdit={onEditSection}
    />
    <ReadyBrandCard brand={brand} labels={labels} onEdit={onEditSection} />
    <ReadyToneCard tone={tone} labels={labels} onEdit={onEditSection} />
    <ReadyHandoffCard handoff={handoff} labels={labels} onEdit={onEditSection} />
  </div>
);
