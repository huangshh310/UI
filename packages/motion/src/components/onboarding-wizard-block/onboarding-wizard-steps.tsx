"use client";

/**
 * OnboardingWizardBlock 的三个步骤面板：基础信息、安全策略与确认 / 完成。
 */
import { cn } from "@matt-ui/utils";
import { CheckCircle2, Globe, ShieldCheck } from "lucide-react";
import { useId } from "react";
import { OtpInput } from "../otp-input/index.js";
import { StretchSwitch } from "../stretch-switch/index.js";
import { regionLabel } from "./onboarding-wizard-block.model.js";
import type {
  OnboardingRegion,
  OnboardingValue,
  OnboardingWizardLabels,
} from "./onboarding-wizard-block.types.js";
import { WIZARD_INPUT } from "./onboarding-wizard-block.variants.js";

export interface StepPanelProps {
  value: OnboardingValue;
  regions?: OnboardingRegion[];
  labels: OnboardingWizardLabels;
  disabled?: boolean;
  patch: (next: Partial<OnboardingValue>) => void;
}

const RegionCard = ({
  item,
  selected,
  disabled,
  onSelect,
}: {
  item: OnboardingRegion;
  selected: boolean;
  disabled?: boolean;
  onSelect: () => void;
}) => (
  <button
    type="button"
    aria-pressed={selected}
    disabled={disabled || item.disabled}
    data-slot="onboarding-wizard-region"
    onClick={onSelect}
    className={cn(
      "flex cursor-pointer flex-col gap-1.5 rounded-xl border border-solid px-3.5 py-2.5 text-left text-xs font-medium transition-colors outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50",
      selected
        ? "border-primary bg-primary/8 text-foreground"
        : "border-transparent bg-secondary/75 text-muted-foreground hover:bg-accent hover:text-foreground",
    )}
  >
    <span className="flex items-center justify-between gap-2">
      <Globe aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
      {item.hint && (
        <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
          {item.hint}
        </span>
      )}
    </span>
    <span className="truncate">{item.label}</span>
  </button>
);

const RegionPicker = ({ value, regions, labels, disabled, patch }: StepPanelProps) => {
  const headingId = useId();
  if (!regions?.length) return null;
  return (
    <div className="flex flex-col gap-2">
      <span id={headingId} className="text-xs font-medium text-foreground">
        {labels.region}
      </span>
      <fieldset
        aria-labelledby={headingId}
        className="m-0 grid min-w-0 grid-cols-1 gap-2 border-0 p-0 sm:grid-cols-3"
      >
        {regions.map((item) => (
          <RegionCard
            key={item.id}
            item={item}
            selected={value.region === item.id}
            disabled={disabled}
            onSelect={() => patch({ region: item.id })}
          />
        ))}
      </fieldset>
    </div>
  );
};

export const StepProfile = (props: StepPanelProps & { invalid: boolean }) => {
  const { value, labels, disabled, patch, invalid } = props;
  const inputId = useId();
  const errorId = `${inputId}-error`;
  return (
    <div data-slot="onboarding-wizard-profile" className="flex flex-col gap-4">
      <p className="m-0 text-sm font-semibold text-foreground">{labels.profileHeading}</p>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={inputId} className="text-xs font-medium text-foreground">
          {labels.workspace}
        </label>
        <input
          id={inputId}
          value={value.workspace}
          required
          disabled={disabled}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? errorId : undefined}
          onChange={(event) => patch({ workspace: event.target.value })}
          placeholder={labels.workspacePlaceholder}
          className={WIZARD_INPUT}
        />
        {invalid && (
          <p id={errorId} role="alert" className="m-0 text-xs text-destructive">
            {labels.workspaceRequired}
          </p>
        )}
      </div>
      <RegionPicker {...props} />
    </div>
  );
};

const SwitchRow = ({
  title,
  description,
  checked,
  disabled,
  onCheckedChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onCheckedChange: (next: boolean) => void;
}) => (
  <div className="flex items-center justify-between gap-3">
    <div>
      <p className="m-0 text-xs font-medium text-foreground">{title}</p>
      <p className="m-0 text-[11px] text-muted-foreground">{description}</p>
    </div>
    <StretchSwitch
      aria-label={title}
      checked={checked}
      disabled={disabled}
      onCheckedChange={onCheckedChange}
    />
  </div>
);

export const StepSecurity = ({
  value,
  labels,
  disabled,
  patch,
  otpLength,
}: StepPanelProps & { otpLength: number }) => (
  <div data-slot="onboarding-wizard-security" className="flex flex-col gap-4">
    <p className="m-0 text-sm font-semibold text-foreground">{labels.securityHeading}</p>
    <div className="flex flex-col gap-3.5 rounded-2xl bg-muted/55 p-4">
      <SwitchRow
        title={labels.sso}
        description={labels.ssoDescription}
        checked={value.sso}
        disabled={disabled}
        onCheckedChange={(sso) => patch({ sso })}
      />
      <SwitchRow
        title={labels.audit}
        description={labels.auditDescription}
        checked={value.audit}
        disabled={disabled}
        onCheckedChange={(audit) => patch({ audit })}
      />
    </div>
    <div className="flex flex-col gap-2">
      <span className="text-xs font-medium text-foreground">{labels.otp(otpLength)}</span>
      <OtpInput
        length={otpLength}
        value={value.otp}
        disabled={disabled}
        onValueChange={(otp) => patch({ otp })}
        aria-label={labels.otpGroup}
      />
    </div>
  </div>
);

const SummaryItem = ({ term, detail }: { term: string; detail: string }) => (
  <div>
    <dt className="m-0 text-muted-foreground">{term}</dt>
    <dd className="m-0 mt-1 font-medium text-foreground">{detail}</dd>
  </div>
);

export const StepSummary = ({
  value,
  regions,
  labels,
  completed,
}: StepPanelProps & { completed: boolean }) => {
  const region = regionLabel(regions, value.region);
  if (completed) {
    return (
      <div
        data-slot="onboarding-wizard-done"
        className="flex flex-col items-center gap-2.5 py-6 text-center"
      >
        <span className="inline-flex size-12 items-center justify-center rounded-full bg-success/12 text-success">
          <CheckCircle2 aria-hidden="true" className="size-6" />
        </span>
        <p className="m-0 text-base font-semibold tracking-tight text-foreground">
          {labels.doneTitle}
        </p>
        <p className="m-0 max-w-md text-xs leading-relaxed text-muted-foreground">
          {labels.doneDescription(value.workspace, region)}
        </p>
      </div>
    );
  }
  const security = [value.sso ? labels.ssoOn : labels.ssoOff, value.audit && labels.auditOn];
  return (
    <div data-slot="onboarding-wizard-confirm" className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <ShieldCheck aria-hidden="true" className="size-4 text-foreground" />
        <p className="m-0 text-sm font-semibold text-foreground">{labels.confirmHeading}</p>
      </div>
      <dl className="m-0 grid grid-cols-1 gap-3 rounded-2xl bg-muted/55 p-4 text-xs sm:grid-cols-3">
        <SummaryItem term={labels.workspace} detail={value.workspace} />
        {region && <SummaryItem term={labels.region} detail={region} />}
        <SummaryItem term={labels.security} detail={security.filter(Boolean).join(" · ")} />
      </dl>
    </div>
  );
};
