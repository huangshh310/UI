"use client";

import { Bot, Check, LifeBuoy, MessageSquareText, SlidersHorizontal } from "lucide-react";
import { useId } from "react";
import { resolveToneMonogram } from "./onboarding-tone-screen.a-model.js";
import type {
  OnboardingHandoffTarget,
  OnboardingLengthOption,
  OnboardingResponseLength,
  OnboardingToneConfig,
  OnboardingToneOption,
  OnboardingToneScreenLabels,
  OnboardingToneStyle,
} from "./onboarding-tone-screen.types.js";
import {
  onboardingToneCardClass,
  onboardingToneChoiceCardVariants,
  onboardingToneHandoffRowVariants,
  onboardingToneInputClass,
  onboardingToneSegmentVariants,
} from "./onboarding-tone-screen.variants.js";

const ToneAssistantNameField = ({
  assistantName,
  labels,
  onChangeName,
}: {
  assistantName: string;
  labels: OnboardingToneScreenLabels;
  onChangeName: (value: string) => void;
}) => {
  const inputId = useId();
  return (
    <section data-slot="onboarding-tone-name-card" className={onboardingToneCardClass}>
      <div className="flex items-start gap-2.5">
        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-info">
          <Bot className="size-4" aria-hidden="true" />
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <label htmlFor={inputId} className="text-xs font-semibold text-foreground">
            {labels.assistantNameLabel}
          </label>
          <p className="m-0 text-[11px] text-muted-foreground">{labels.assistantNameHint}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary font-mono text-xs font-semibold text-primary-foreground"
        >
          {resolveToneMonogram(assistantName)}
        </span>
        <input
          id={inputId}
          type="text"
          value={assistantName}
          placeholder={labels.assistantNamePlaceholder}
          onChange={(event) => onChangeName(event.target.value)}
          className={onboardingToneInputClass}
        />
      </div>
    </section>
  );
};

const ToneStyleOptionButton = ({
  option,
  selected,
  onSelect,
}: {
  option: OnboardingToneOption;
  selected: boolean;
  onSelect: () => void;
}) => (
  <button
    type="button"
    aria-pressed={selected}
    data-slot="onboarding-tone-style-option"
    onClick={onSelect}
    className={onboardingToneChoiceCardVariants({ selected })}
  >
    <span className="flex w-full items-center justify-between gap-2">
      <span className="text-xs font-semibold text-foreground">{option.label}</span>
      {selected ? (
        <Check className="size-3.5 shrink-0 text-info" aria-hidden="true" />
      ) : (
        option.badge && (
          <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
            {option.badge}
          </span>
        )
      )}
    </span>
    <span className="text-[11px] leading-relaxed text-muted-foreground">{option.description}</span>
  </button>
);

const ToneStyleFieldset = ({
  options,
  selectedTone,
  labels,
  onSelectTone,
}: {
  options: readonly OnboardingToneOption[];
  selectedTone: OnboardingToneStyle;
  labels: OnboardingToneScreenLabels;
  onSelectTone: (tone: OnboardingToneStyle) => void;
}) => (
  <section data-slot="onboarding-tone-style-card" className={onboardingToneCardClass}>
    <div className="flex items-start gap-2.5">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-info">
        <MessageSquareText className="size-4" aria-hidden="true" />
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <h2 className="m-0 text-xs font-semibold text-foreground">{labels.toneSectionLabel}</h2>
        <p className="m-0 text-[11px] text-muted-foreground">{labels.toneSectionHint}</p>
      </div>
    </div>
    <fieldset className="m-0 grid grid-cols-1 gap-2.5 border-0 p-0 @[480px]:grid-cols-2">
      <legend className="sr-only">{labels.toneSectionLabel}</legend>
      {options.map((option) => (
        <ToneStyleOptionButton
          key={option.id}
          option={option}
          selected={option.id === selectedTone}
          onSelect={() => onSelectTone(option.id)}
        />
      ))}
    </fieldset>
  </section>
);

const ToneLengthFieldset = ({
  options,
  selectedLength,
  labels,
  onSelectLength,
}: {
  options: readonly OnboardingLengthOption[];
  selectedLength: OnboardingResponseLength;
  labels: OnboardingToneScreenLabels;
  onSelectLength: (length: OnboardingResponseLength) => void;
}) => (
  <section data-slot="onboarding-tone-length-card" className={onboardingToneCardClass}>
    <div className="flex items-start gap-2.5">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-info">
        <SlidersHorizontal className="size-4" aria-hidden="true" />
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <h2 className="m-0 text-xs font-semibold text-foreground">{labels.lengthSectionLabel}</h2>
        <p className="m-0 text-[11px] text-muted-foreground">{labels.lengthSectionHint}</p>
      </div>
    </div>
    <fieldset className="m-0 flex flex-col gap-2 border-0 p-0 @[460px]:flex-row">
      <legend className="sr-only">{labels.lengthSectionLabel}</legend>
      {options.map((option) => {
        const selected = option.id === selectedLength;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={selected}
            data-slot="onboarding-tone-length-option"
            onClick={() => onSelectLength(option.id)}
            className={onboardingToneSegmentVariants({ selected })}
          >
            <span className="flex w-full items-center justify-between gap-1.5">
              <span className="text-xs font-semibold text-foreground">{option.label}</span>
              {selected && <Check className="size-3.5 shrink-0 text-info" aria-hidden="true" />}
            </span>
            <span className="text-[11px] text-muted-foreground">{option.description}</span>
          </button>
        );
      })}
    </fieldset>
  </section>
);

const ToneHandoffOptionRow = ({
  target,
  selected,
  onSelect,
}: {
  target: OnboardingHandoffTarget;
  selected: boolean;
  onSelect: () => void;
}) => (
  <button
    type="button"
    aria-pressed={selected}
    data-slot="onboarding-tone-handoff-option"
    onClick={onSelect}
    className={onboardingToneHandoffRowVariants({ selected })}
  >
    <span className="flex min-w-0 items-center gap-2.5">
      <span
        aria-hidden="true"
        className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted font-mono text-[11px] font-semibold text-foreground"
      >
        {target.monogram ?? resolveToneMonogram(target.name)}
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="truncate text-xs font-semibold text-foreground">{target.name}</span>
        {(target.description ?? target.role) && (
          <span className="truncate text-[11px] text-muted-foreground">
            {target.description ?? target.role}
          </span>
        )}
      </span>
    </span>
    <span className="flex shrink-0 items-center gap-2">
      {target.sla && (
        <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
          {target.sla}
        </span>
      )}
      {selected && <Check className="size-4 shrink-0 text-info" aria-hidden="true" />}
    </span>
  </button>
);

const ToneHandoffFieldset = ({
  targets,
  selectedTargetId,
  labels,
  onSelectTarget,
}: {
  targets: readonly OnboardingHandoffTarget[];
  selectedTargetId: string;
  labels: OnboardingToneScreenLabels;
  onSelectTarget: (targetId: string) => void;
}) => (
  <section data-slot="onboarding-tone-handoff-card" className={onboardingToneCardClass}>
    <div className="flex items-start gap-2.5">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-info">
        <LifeBuoy className="size-4" aria-hidden="true" />
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <h2 className="m-0 text-xs font-semibold text-foreground">{labels.handoffSectionLabel}</h2>
        <p className="m-0 text-[11px] text-muted-foreground">{labels.handoffSectionHint}</p>
      </div>
    </div>
    {targets.length === 0 ? (
      <p className="m-0 text-xs text-muted-foreground">{labels.handoffEmptyHint}</p>
    ) : (
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="sr-only">{labels.handoffSectionLabel}</legend>
        {targets.map((target) => (
          <ToneHandoffOptionRow
            key={target.id}
            target={target}
            selected={target.id === selectedTargetId}
            onSelect={() => onSelectTarget(target.id)}
          />
        ))}
      </fieldset>
    )}
  </section>
);

export interface OnboardingToneFormPanelProps {
  config: OnboardingToneConfig;
  toneOptions: readonly OnboardingToneOption[];
  lengthOptions: readonly OnboardingLengthOption[];
  handoffTargets: readonly OnboardingHandoffTarget[];
  labels: OnboardingToneScreenLabels;
  onPatchConfig: (patch: Partial<OnboardingToneConfig>) => void;
}

export const OnboardingToneFormPanel = ({
  config,
  toneOptions,
  lengthOptions,
  handoffTargets,
  labels,
  onPatchConfig,
}: OnboardingToneFormPanelProps) => (
  <div data-slot="onboarding-tone-form-panel" className="flex min-w-0 flex-col gap-4">
    <ToneAssistantNameField
      assistantName={config.assistantName}
      labels={labels}
      onChangeName={(assistantName) => onPatchConfig({ assistantName })}
    />
    <ToneStyleFieldset
      options={toneOptions}
      selectedTone={config.tone}
      labels={labels}
      onSelectTone={(tone) => onPatchConfig({ tone })}
    />
    <ToneLengthFieldset
      options={lengthOptions}
      selectedLength={config.responseLength}
      labels={labels}
      onSelectLength={(responseLength) => onPatchConfig({ responseLength })}
    />
    <ToneHandoffFieldset
      targets={handoffTargets}
      selectedTargetId={config.handoffTargetId}
      labels={labels}
      onSelectTarget={(handoffTargetId) => onPatchConfig({ handoffTargetId })}
    />
  </div>
);
