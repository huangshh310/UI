"use client";

/** StepperForm：多步向导表单容器，支持分步校验、可回跳进度条、异步提交态与成功收束视图。 */
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useMemo, useState } from "react";
import { DEFAULT_STEPPER_FORM_LABELS } from "./stepper-form.model.js";
import { StepperFooter, StepperHeaderBar, StepperMotionViewport } from "./stepper-form.steps.js";
import type {
  StepperFormLabels,
  StepperFormProps,
  StepperStepConfig,
} from "./stepper-form.types.js";
import { sfCardBody, sfRoot } from "./stepper-form.variants.js";

function stripStepperFormProps<V>(props: StepperFormProps<V>) {
  const {
    steps: _st,
    values: _v,
    defaultValues: _dv,
    onValuesChange: _ovc,
    onComplete: _oc,
    defaultStep: _ds,
    step: _sp,
    onStepChange: _osc,
    disabled: _d,
    labels: _l,
    success: _sc,
    surface: _sf,
    title: _t,
    className: _c,
    ...rest
  } = props;
  return rest;
}

/** 末步提交：提交中、提交错误与完成态 */
function useSubmission<V>(props: StepperFormProps<V>, fallbackError: string) {
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);
  const submit = async (values: V) => {
    setSubmitting(true);
    setSubmitError(null);
    try {
      await props.onComplete?.(values);
      if (props.success) setCompleted(true);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : fallbackError);
    } finally {
      setSubmitting(false);
    }
  };
  return { submitting, submitError, setSubmitError, completed, setCompleted, submit };
}

/** 表单值的受控 / 非受控合一：受控时只上报，非受控时同时写入内部状态 */
function useFormValues<V>(props: StepperFormProps<V>) {
  const [innerValues, setInnerValues] = useState<V>(props.defaultValues);
  const values = props.values ?? innerValues;
  const commit = (next: V) => {
    if (props.values === undefined) setInnerValues(next);
    props.onValuesChange?.(next);
  };
  return { values, commit };
}

function useStepperFormState<V>(props: StepperFormProps<V>, labels: StepperFormLabels) {
  const [innerStep, setInnerStep] = useState(props.defaultStep ?? 0);
  const [dir, setDir] = useState(1);
  const { values, commit } = useFormValues(props);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const submission = useSubmission(props, labels.submitError);
  const activeStep = props.step ?? innerStep;

  const setStep = (next: number) => {
    const clamped = Math.max(0, Math.min(props.steps.length - 1, next));
    setDir(clamped >= activeStep ? 1 : -1);
    if (props.step === undefined) setInnerStep(clamped);
    setErrors({});
    submission.setSubmitError(null);
    props.onStepChange?.(clamped);
  };
  const setValues = (updater: Partial<V> | ((prev: V) => V)) => {
    commit(typeof updater === "function" ? updater(values) : { ...values, ...updater });
    setErrors({});
  };
  const handleNext = async () => {
    const validation = props.steps[activeStep]?.validate?.(values);
    if (validation && Object.keys(validation).length > 0) return setErrors(validation);
    if (activeStep < props.steps.length - 1) return setStep(activeStep + 1);
    await submission.submit(values);
  };
  const reset = () => {
    commit(props.defaultValues);
    submission.setCompleted(false);
    setStep(props.defaultStep ?? 0);
  };
  const { submitting, submitError, completed } = submission;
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

function resolvePrimaryLabel(labels: StepperFormLabels, submitting: boolean, isLast: boolean) {
  if (submitting) return labels.submitting;
  return isLast ? labels.submit : labels.continue;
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

interface CardBodyProps<V> {
  props: StepperFormProps<V>;
  s: ReturnType<typeof useStepperFormState<V>>;
  labels: StepperFormLabels;
  reducedMotion: boolean;
}

function StepperCardBody<V>({ props, s, labels, reducedMotion }: CardBodyProps<V>) {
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
          backLabel={labels.back}
          submitError={s.submitError}
          submitting={s.submitting}
          disabled={props.disabled}
          primaryLabel={resolvePrimaryLabel(labels, s.submitting, isLast)}
          onBack={() => s.setStep(s.activeStep - 1)}
          onNext={() => void s.handleNext()}
        />
      )}
    </div>
  );
}

export function StepperForm<V>(props: StepperFormProps<V>) {
  const labels = useMemo(
    () => ({ ...DEFAULT_STEPPER_FORM_LABELS, ...props.labels }),
    [props.labels],
  );
  const s = useStepperFormState(props, labels);
  const reducedMotion = Boolean(useReducedMotion());
  const showSuccess = Boolean(s.completed && props.success);

  return (
    <article
      aria-label={props.title ?? labels.form}
      data-disabled={props.disabled ? "" : undefined}
      data-slot="stepper-form"
      data-surface={props.surface ?? "clean"}
      className={cn(sfRoot, props.className)}
      {...stripStepperFormProps(props)}
    >
      <StepperHeaderBar
        steps={props.steps}
        activeStep={showSuccess ? props.steps.length : s.activeStep}
        disabled={props.disabled}
        stepProgress={labels.stepProgress}
        onJump={(idx) => {
          if (!showSuccess) s.setStep(idx);
        }}
      />
      <StepperCardBody props={props} s={s} labels={labels} reducedMotion={reducedMotion} />
    </article>
  );
}
