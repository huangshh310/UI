"use client";

/**
 * OnboardingWizardBlock：由 StretchSwitch、OtpInput 与 NumberFlow 组合的三步工作区初始化引导区块。
 * 区域选项、表单值与步骤均由使用者提供或受控；完成动作只回调 onComplete，具体业务由使用者实现。
 */
import { cn } from "@matt-ui/utils";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useMemo, useState, type ReactNode } from "react";
import {
  DEFAULT_ONBOARDING_WIZARD_LABELS,
  ONBOARDING_STEP_COUNT,
} from "./onboarding-wizard-block.model.js";
import { useWizardStep, useWizardValue } from "./onboarding-wizard-block.state.js";
import type {
  OnboardingWizardBlockProps,
  OnboardingWizardLabels,
} from "./onboarding-wizard-block.types.js";
import {
  WIZARD_PRIMARY_BUTTON,
  WIZARD_SECONDARY_BUTTON,
  WIZARD_SURFACE_CLASS,
} from "./onboarding-wizard-block.variants.js";
import { StepHeader } from "./onboarding-wizard-header.js";
import {
  StepProfile,
  StepSecurity,
  StepSummary,
  type StepPanelProps,
} from "./onboarding-wizard-steps.js";

const LAST_STEP = ONBOARDING_STEP_COUNT - 1;

interface WizardFooterProps {
  step: number;
  labels: OnboardingWizardLabels;
  disabled?: boolean;
  canFinish: boolean;
  onBack: () => void;
  onNext: () => void;
}

const WizardFooter = ({ step, labels, disabled, canFinish, onBack, onNext }: WizardFooterProps) => {
  const completed = step === ONBOARDING_STEP_COUNT;
  const showNext = !completed && (step < LAST_STEP || canFinish);
  return (
    <div
      data-slot="onboarding-wizard-footer"
      className="flex flex-wrap items-center justify-between gap-2 pt-2"
    >
      <button
        type="button"
        disabled={disabled || step === 0}
        onClick={onBack}
        className={WIZARD_SECONDARY_BUTTON}
      >
        {completed ? labels.restart : labels.back}
      </button>
      <div className="flex items-center gap-3">
        {!completed && (
          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
            {labels.stepCounter(step + 1, ONBOARDING_STEP_COUNT)}
          </span>
        )}
        {showNext && (
          <button
            type="button"
            disabled={disabled}
            onClick={onNext}
            className={WIZARD_PRIMARY_BUTTON}
          >
            {step === LAST_STEP ? labels.finish : labels.next}
          </button>
        )}
      </div>
    </div>
  );
};

const StepMotionPanel = ({
  panelKey,
  reduced,
  children,
}: {
  panelKey: number;
  reduced: boolean | null;
  children: ReactNode;
}) => (
  <AnimatePresence mode="wait" initial={false}>
    <motion.div
      key={panelKey}
      initial={reduced ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      {children}
    </motion.div>
  </AnimatePresence>
);

const StepBody = ({
  step,
  invalid,
  otpLength,
  ...panel
}: StepPanelProps & { step: number; invalid: boolean; otpLength: number }) => {
  if (step === 0) return <StepProfile {...panel} invalid={invalid} />;
  if (step === 1) return <StepSecurity {...panel} otpLength={otpLength} />;
  return <StepSummary {...panel} completed={step === ONBOARDING_STEP_COUNT} />;
};

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
const nativeDivProps = ({
  title: _title,
  description: _description,
  variant: _variant,
  regions: _regions,
  otpLength: _otpLength,
  value: _value,
  defaultValue: _defaultValue,
  onValueChange: _onValueChange,
  step: _step,
  defaultStep: _defaultStep,
  onStepChange: _onStepChange,
  allowStepJump: _allowStepJump,
  disabled: _disabled,
  error: _error,
  labels: _labels,
  onComplete: _onComplete,
  className: _className,
  ...rest
}: OnboardingWizardBlockProps) => rest;

const useWizardFlow = (props: OnboardingWizardBlockProps) => {
  const { value, patch } = useWizardValue(props);
  const { step, go } = useWizardStep(props);
  const [touched, setTouched] = useState(false);
  const invalid = touched && step === 0 && value.workspace.trim() === "";
  const next = () => {
    if (step === 0 && value.workspace.trim() === "") return setTouched(true);
    if (step === LAST_STEP) props.onComplete?.(value);
    go(step + 1);
  };
  const back = () => go(step === ONBOARDING_STEP_COUNT ? 0 : step - 1);
  return { value, patch, step, go, invalid, next, back };
};

const WizardContent = ({
  props,
  flow,
  labels,
  reduced,
}: {
  props: OnboardingWizardBlockProps;
  flow: ReturnType<typeof useWizardFlow>;
  labels: OnboardingWizardLabels;
  reduced: boolean | null;
}) => (
  <>
    <StepMotionPanel panelKey={flow.step} reduced={reduced}>
      <StepBody
        value={flow.value}
        regions={props.regions}
        labels={labels}
        disabled={props.disabled}
        patch={flow.patch}
        step={flow.step}
        invalid={flow.invalid}
        otpLength={props.otpLength ?? 4}
      />
    </StepMotionPanel>
    {props.error && (
      <p role="alert" data-slot="onboarding-wizard-error" className="m-0 text-xs text-destructive">
        {props.error}
      </p>
    )}
  </>
);

export const OnboardingWizardBlock = (props: OnboardingWizardBlockProps) => {
  const { variant = "card", allowStepJump = true, disabled, className } = props;
  const reduced = useReducedMotion();
  const labels = useMemo(
    () => ({ ...DEFAULT_ONBOARDING_WIZARD_LABELS, ...props.labels }),
    [props.labels],
  );
  const flow = useWizardFlow(props);
  const completed = flow.step === ONBOARDING_STEP_COUNT;
  const pct = completed ? 100 : Math.round(((flow.step + 1) / ONBOARDING_STEP_COUNT) * 100);

  return (
    <div
      {...nativeDivProps(props)}
      data-slot="onboarding-wizard-block"
      data-variant={variant}
      data-step={flow.step}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-5",
        WIZARD_SURFACE_CLASS[variant],
        className,
      )}
    >
      <StepHeader
        title={props.title ?? labels.title}
        description={props.description}
        step={flow.step}
        pct={pct}
        reduced={reduced}
        canJump={allowStepJump && !completed && !disabled}
        labels={labels}
        onSelectStep={flow.go}
      />
      <WizardContent props={props} flow={flow} labels={labels} reduced={reduced} />
      <WizardFooter
        step={flow.step}
        labels={labels}
        disabled={disabled}
        canFinish={Boolean(props.onComplete)}
        onBack={flow.back}
        onNext={flow.next}
      />
    </div>
  );
};
