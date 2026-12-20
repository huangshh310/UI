"use client";

/** StepperForm：多步向导表单容器，支持分步校验、可回跳进度条、异步提交态与成功收束视图。 */
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useState } from "react";
import { StepperFooter, StepperHeaderBar, StepperMotionViewport } from "./stepper-form.steps.js";
import type { StepperFormProps, StepperStepConfig } from "./stepper-form.types.js";
import { sfCardBody, sfRoot } from "./stepper-form.variants.js";

function stripStepperFormProps<V>(props: StepperFormProps<V>) {
  const {
    steps: _st,
    initialValues: _iv,
    onComplete: _oc,
    initialStep: _is,
    step: _sp,
    onStepChange: _osc,
    submitLabel: _sl,
    submittingLabel: _sbl,
    backLabel: _bl,
    continueLabel: _cl,
    success: _sc,
    surface: _sf,
    title: _t,
    className: _c,
    ...rest
  } = props;
  return rest;
}

async function runFormSubmit<V>(
  props: StepperFormProps<V>,
  values: V,
  setSubmitting: (b: boolean) => void,
  setSubmitError: (e: string | null) => void,
  setCompleted: (b: boolean) => void,
) {
  setSubmitting(true);
  setSubmitError(null);
  try {
    await props.onComplete?.(values);
    if (props.success) setCompleted(true);
  } catch (err) {
    setSubmitError(err instanceof Error ? err.message : "提交失败，请重试");
  } finally {
    setSubmitting(false);
  }
}

function useStepperFormState<V>(props: StepperFormProps<V>) {
  const [innerStep, setInnerStep] = useState(props.initialStep ?? 0);
  const [dir, setDir] = useState(1);
  const [values, setValuesState] = useState<V>(props.initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);
  const activeStep = props.step ?? innerStep;

  const setStep = (next: number) => {
    const clamped = Math.max(0, Math.min(props.steps.length - 1, next));
    setDir(clamped >= activeStep ? 1 : -1);
    if (props.step === undefined) setInnerStep(clamped);
    setErrors({});
    setSubmitError(null);
    props.onStepChange?.(clamped);
  };
  const setValues = (updater: Partial<V> | ((prev: V) => V)) => {
    setValuesState((prev) =>
      typeof updater === "function" ? updater(prev) : { ...prev, ...updater },
    );
    setErrors({});
  };
  const handleNext = async () => {
    const validation = props.steps[activeStep]?.validate?.(values);
    if (validation && Object.keys(validation).length > 0) return setErrors(validation);
    if (activeStep < props.steps.length - 1) return setStep(activeStep + 1);
    await runFormSubmit(props, values, setSubmitting, setSubmitError, setCompleted);
  };
  const reset = () => {
    setValuesState(props.initialValues);
    setCompleted(false);
    setStep(props.initialStep ?? 0);
  };
  return {
    activeStep,
    dir,
    setStep,
    values,
    setValues,
    errors,
    submitting,
    submitError,
    completed,
    handleNext,
    reset,
  };
}

function resolvePrimaryLabel<V>(
  props: StepperFormProps<V>,
  submitting: boolean,
  isLast: boolean,
): string {
  if (submitting) return props.submittingLabel ?? "提交中…";
  return isLast ? (props.submitLabel ?? "完成创建") : (props.continueLabel ?? "继续");
}

const StepperStepContent = <V,>({
  step,
  values,
  setValues,
  errors,
  goTo,
  next,
}: {
  step?: StepperStepConfig<V>;
  values: V;
  setValues: (u: Partial<V> | ((prev: V) => V)) => void;
  errors: Record<string, string>;
  goTo: (idx: number) => void;
  next: () => void;
}) => (
  <div className="grid grid-cols-1 min-w-0 gap-4 p-5">
    {step?.heading && <p className="m-0 text-base font-semibold text-foreground">{step.heading}</p>}
    {step?.description && (
      <p className="m-0 -mt-3 text-xs text-muted-foreground">{step.description}</p>
    )}
    {step?.render({ values, setValues, errors, goTo, next })}
  </div>
);

function StepperCardBody<V>({
  props,
  s,
  reducedMotion,
}: {
  props: StepperFormProps<V>;
  s: ReturnType<typeof useStepperFormState<V>>;
  reducedMotion: boolean;
}) {
  const current = props.steps[s.activeStep];
  const isLast = s.activeStep === props.steps.length - 1;
  const showSuccess = Boolean(s.completed && props.success);
  const paneKey = showSuccess ? "stepper-success" : String(current?.id ?? s.activeStep);
  return (
    <div className={sfCardBody}>
      <StepperMotionViewport
        paneKey={paneKey}
        dir={s.dir}
        isSuccess={showSuccess}
        reducedMotion={reducedMotion}
      >
        {showSuccess ? (
          props.success!(s.values, s.reset)
        ) : (
          <StepperStepContent
            step={current}
            values={s.values}
            setValues={s.setValues}
            errors={s.errors}
            goTo={s.setStep}
            next={() => void s.handleNext()}
          />
        )}
      </StepperMotionViewport>
      {!showSuccess && (
        <StepperFooter
          canGoBack={s.activeStep > 0}
          backLabel={props.backLabel ?? "上一步"}
          submitError={s.submitError}
          submitting={s.submitting}
          primaryLabel={resolvePrimaryLabel(props, s.submitting, isLast)}
          onBack={() => s.setStep(s.activeStep - 1)}
          onNext={() => void s.handleNext()}
        />
      )}
    </div>
  );
}

export function StepperForm<V>(props: StepperFormProps<V>) {
  const s = useStepperFormState(props);
  const reducedMotion = Boolean(useReducedMotion());
  const showSuccess = Boolean(s.completed && props.success);

  return (
    <article
      aria-label={props.title ?? "多步骤表单"}
      data-slot="stepper-form"
      data-surface={props.surface ?? "clean"}
      className={cn(sfRoot, props.className)}
      {...stripStepperFormProps(props)}
    >
      <StepperHeaderBar
        steps={props.steps}
        activeStep={showSuccess ? props.steps.length : s.activeStep}
        onJump={(idx) => {
          if (!showSuccess) s.setStep(idx);
        }}
      />
      <StepperCardBody props={props} s={s} reducedMotion={reducedMotion} />
    </article>
  );
}
