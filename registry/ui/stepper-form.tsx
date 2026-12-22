// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/** StepperForm：多步向导表单容器，支持分步校验、可回跳进度条、异步提交态与成功收束视图。 */

import { cn } from "@/lib/utils";
import { Check, LoaderCircle, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  createContext,
  type ComponentProps,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  useContext,
  useId,
  useMemo,
  useState,
} from "react";

export const sfRoot = [
  "group/sf @container/sf box-border grid grid-cols-1 min-w-0 w-full max-w-[32.5rem] overflow-hidden rounded-xl bg-card font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "shadow-[0_0_0_1px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.06)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_2px_10px_rgba(0,0,0,0.45)]",
  "data-[surface=classic]:rounded-[20px] data-[surface=classic]:bg-muted/85 data-[surface=classic]:p-1 data-[surface=classic]:shadow-[0_0_0_1px_var(--ui-border),0_6px_22px_-6px_rgba(0,0,0,0.12)]",
].join(" ");

export const sfStepBar = [
  "grid gap-2 px-5 pt-4 pb-3 border-b border-border/70",
  "group-data-[surface=classic]/sf:border-b-0 group-data-[surface=classic]/sf:px-4 group-data-[surface=classic]/sf:py-2.5",
].join(" ");

export const sfCardBody = [
  "grid grid-cols-1 min-w-0 bg-card",
  "group-data-[surface=classic]/sf:overflow-hidden group-data-[surface=classic]/sf:rounded-2xl group-data-[surface=classic]/sf:border group-data-[surface=classic]/sf:border-border/75 group-data-[surface=classic]/sf:shadow-2xs",
].join(" ");

export const sfPrimaryBtn = [
  "inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-foreground px-3.5 text-xs font-medium text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  "group-data-[surface=classic]/sf:rounded-full group-data-[surface=classic]/sf:shadow-xs",
].join(" ");

export const sfInputShell = [
  "flex h-9 w-full min-w-0 items-center overflow-hidden rounded-lg border border-border bg-background text-[13px] transition-colors",
  "focus-within:border-(--ui-trail) focus-within:ring-2 focus-within:ring-(--ui-trail)/20",
  "data-[invalid=true]:border-destructive data-[invalid=true]:focus-within:ring-destructive/20",
].join(" ");
export type StepperFormSurface = "clean" | "classic";

export interface StepperRenderContext<V> {
  values: V;
  setValues: (updater: Partial<V> | ((prev: V) => V)) => void;
  errors: Record<string, string>;
  goTo: (stepIndex: number) => void;
  next: () => void;
}

export interface StepperStepConfig<V> {
  id: string;
  title: string;
  heading?: string;
  description?: string;
  render: (ctx: StepperRenderContext<V>) => ReactNode;
  validate?: (values: V) => Record<string, string> | undefined;
}

/** StepperForm 内部生成的全部文案；含变量的文案为函数 */
export interface StepperFormLabels {
  /** 未传 title 时表单的无障碍名称 */
  form: string;
  back: string;
  continue: string;
  /** 末步提交按钮 */
  submit: string;
  submitting: string;
  /** onComplete 抛出非 Error 值时的提示 */
  submitError: string;
  /** 窄屏步骤提示 */
  stepProgress: (current: number, total: number, title: string) => string;
}

export interface StepperFormProps<V> extends Omit<ComponentProps<"article">, "title"> {
  /** 步骤配置：标题、校验函数与内容渲染器 */
  steps: StepperStepConfig<V>[];
  /** 受控的表单值 */
  values?: V;
  /** 非受控的初始表单值；受控时作为 reset 的回退值 */
  defaultValues: V;
  /** 表单值变化时触发 */
  onValuesChange?: (values: V) => void;
  /** 末步提交；返回 Promise 时展示提交中状态，抛错时展示错误提示 */
  onComplete?: (values: V) => void | Promise<void>;
  /** 受控的当前步骤索引 */
  step?: number;
  /** 非受控的初始步骤索引 */
  defaultStep?: number;
  onStepChange?: (step: number) => void;
  /** 禁用步骤跳转与全部导航按钮 */
  disabled?: boolean;
  /** 提交成功后的结果视图；未提供时提交后停留在末步 */
  success?: (values: V, reset: () => void) => ReactNode;
  surface?: StepperFormSurface;
  /** 表单的无障碍名称 */
  title?: string;
  /** 覆盖组件内部文案 */
  labels?: Partial<StepperFormLabels>;
}

export interface StepperFieldLabels {
  /** 选填字段的标记文字 */
  optional: string;
}

export interface StepperFieldProps {
  name: string;
  label: string;
  hint?: string;
  optional?: boolean;
  error?: string;
  children: ReactNode;
  labels?: Partial<StepperFieldLabels>;
}

export interface StepperInputProps extends InputHTMLAttributes<HTMLInputElement> {
  prefix?: string;
}

export interface StepperTagsLabels {
  /** 输入框的无障碍名称 */
  input: string;
  /** 移除按钮的无障碍名称 */
  remove: (item: string) => string;
  /** 达到上限时的提示 */
  maxReached: (max: number) => string;
  /** 默认邮箱校验：超长提示 */
  tooLong: string;
  /** 默认邮箱校验：格式错误提示 */
  invalid: string;
}

export interface StepperTagsProps {
  value: string[];
  onChange: (next: string[]) => void;
  /** 返回错误文案以阻止添加；默认按邮箱格式校验 */
  validate?: (item: string) => string | null;
  max?: number;
  placeholder?: string;
  disabled?: boolean;
  labels?: Partial<StepperTagsLabels>;
}

export interface StepperChoiceOption {
  value: string;
  title: string;
  aside?: string;
  description?: string;
  badge?: string;
}

export interface StepperChoicesProps {
  value: string;
  onChange: (next: string) => void;
  options: readonly StepperChoiceOption[];
  label: string;
}

export interface StepperReviewRow {
  label: string;
  value: ReactNode;
  step?: number;
}

export interface StepperReviewLabels {
  /** 回跳修改按钮 */
  edit: string;
}

export interface StepperReviewProps {
  rows: readonly StepperReviewRow[];
  /** 提供时每行渲染回跳修改按钮 */
  onEdit?: (step: number) => void;
  labels?: Partial<StepperReviewLabels>;
}

export interface StepperSuccessProps {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}
const FieldContext = createContext<{ id: string; invalid: boolean } | null>(null);

export function StepperField({
  name,
  label,
  hint,
  optional,
  error,
  children,
  labels,
}: StepperFieldProps) {
  const id = `sf-${name}-${useId()}`;
  const invalid = Boolean(error);

  return (
    <FieldContext.Provider value={{ id, invalid }}>
      <div data-slot="stepper-field" className="grid grid-cols-1 min-w-0 gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor={id} className="text-xs font-medium text-foreground">
            {label}
          </label>
          {optional && (
            <span className="text-[11px] text-muted-foreground">
              {labels?.optional ?? DEFAULT_STEPPER_FIELD_LABELS.optional}
            </span>
          )}
        </div>
        {children}
        {error ? (
          <p role="alert" className="m-0 text-xs text-destructive">
            {error}
          </p>
        ) : (
          hint && <p className="m-0 text-xs text-muted-foreground">{hint}</p>
        )}
      </div>
    </FieldContext.Provider>
  );
}

export function StepperInput({ prefix, className, id, ...rest }: StepperInputProps) {
  const ctx = useContext(FieldContext);
  const inputId = id ?? ctx?.id;
  return (
    <div
      data-slot="stepper-input"
      data-invalid={ctx?.invalid ? "true" : "false"}
      className={sfInputShell}
    >
      {prefix && (
        <span className="shrink-0 select-none bg-muted/50 px-2.5 py-2 text-xs text-muted-foreground border-r border-border/70">
          {prefix}
        </span>
      )}
      <input
        id={inputId}
        aria-invalid={ctx?.invalid || undefined}
        className={cn(
          "h-full w-full min-w-0 border-0 bg-transparent px-2.5 text-[13px] text-foreground outline-none placeholder:text-muted-foreground",
          className,
        )}
        {...rest}
      />
    </div>
  );
}

interface TagChipProps {
  item: string;
  removeLabel: string;
  disabled?: boolean;
  onRemove: () => void;
}

const TagChip = ({ item, removeLabel, disabled, onRemove }: TagChipProps) => (
  <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-foreground">
    <span>{item}</span>
    <button
      type="button"
      aria-label={removeLabel}
      disabled={disabled}
      onClick={onRemove}
      className="inline-flex cursor-pointer border-0 bg-transparent p-0 text-muted-foreground hover:text-foreground"
    >
      <X className="size-3" aria-hidden="true" />
    </button>
  </span>
);

function useStepperTagsState(
  { value, onChange, validate, max = 10 }: StepperTagsProps,
  labels: StepperTagsLabels,
) {
  const [draft, setDraft] = useState("");
  const [tagError, setTagError] = useState<string | null>(null);

  const commitItem = (raw: string) => {
    const clean = raw.trim();
    if (!clean) return;
    if (value.length >= max) return setTagError(labels.maxReached(max));
    const err = validate ? validate(clean) : validateEmail(clean, labels);
    if (err) return setTagError(err);
    if (!value.includes(clean)) onChange([...value, clean]);
    setDraft("");
    setTagError(null);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if ((e.key === "Enter" || e.key === ",") && draft.trim()) {
      e.preventDefault();
      commitItem(draft);
    } else if (e.key === "Backspace" && !draft && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };
  return { draft, setDraft, tagError, setTagError, handleKeyDown };
}

export function StepperTags(props: StepperTagsProps) {
  const { value, onChange, placeholder = "name@company.com", disabled } = props;
  const labels = useMemo(
    () => ({ ...DEFAULT_STEPPER_TAGS_LABELS, ...props.labels }),
    [props.labels],
  );
  const ctx = useContext(FieldContext);
  const s = useStepperTagsState(props, labels);

  return (
    <div data-slot="stepper-tags" className="grid grid-cols-1 min-w-0 gap-1">
      <div
        data-invalid={Boolean(s.tagError || ctx?.invalid)}
        className="flex min-h-9 flex-wrap items-center gap-1.5 rounded-lg border border-border bg-background px-2 py-1.5 focus-within:border-(--ui-trail) focus-within:ring-2 focus-within:ring-(--ui-trail)/20"
      >
        {value.map((item) => (
          <TagChip
            key={item}
            item={item}
            removeLabel={labels.remove(item)}
            disabled={disabled}
            onRemove={() => onChange(value.filter((v) => v !== item))}
          />
        ))}
        <input
          id={ctx?.id}
          type="text"
          value={s.draft}
          aria-label={labels.input}
          disabled={disabled}
          placeholder={value.length === 0 ? placeholder : ""}
          onChange={(e) => {
            s.setDraft(e.target.value);
            if (s.tagError) s.setTagError(null);
          }}
          onKeyDown={s.handleKeyDown}
          className="min-w-28 flex-1 border-0 bg-transparent text-[13px] text-foreground outline-none placeholder:text-muted-foreground"
        />
      </div>
      {s.tagError && (
        <p role="alert" className="m-0 text-xs text-destructive">
          {s.tagError}
        </p>
      )}
    </div>
  );
}

const ChoiceRadioDot = ({ active }: { active: boolean }) => (
  <span
    aria-hidden="true"
    className={cn(
      "inline-flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors",
      active ? "border-(--ui-trail) bg-(--ui-trail)" : "border-border bg-card",
    )}
  >
    {active && <span className="size-1.5 rounded-full bg-white" />}
  </span>
);

interface ChoiceCardProps {
  opt: StepperChoicesProps["options"][number];
  active: boolean;
  layoutId: string;
  reducedMotion: boolean;
  onSelect: () => void;
}

const StepperChoiceCard = ({ opt, active, layoutId, reducedMotion, onSelect }: ChoiceCardProps) => (
  <button
    type="button"
    aria-pressed={active}
    onClick={onSelect}
    className="relative grid cursor-pointer content-start gap-1.5 rounded-xl border border-border bg-card p-3 text-left transition-colors hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
  >
    {active && (
      <motion.span
        layoutId={reducedMotion ? undefined : layoutId}
        transition={
          reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 460, damping: 34 }
        }
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px rounded-xl border-2 border-(--ui-trail) bg-(--ui-trail)/8"
      />
    )}
    <div className="relative z-10 flex items-center justify-between gap-2">
      <span className="flex flex-wrap items-center gap-1.5 font-semibold text-foreground">
        <span>{opt.title}</span>
        {opt.badge && (
          <span className="rounded-md bg-(--ui-trail)/16 px-1.5 py-0.5 text-[10px] font-medium text-foreground">
            {opt.badge}
          </span>
        )}
      </span>
      <ChoiceRadioDot active={active} />
    </div>
    {opt.aside && (
      <span className="relative z-10 text-xs font-medium text-foreground">{opt.aside}</span>
    )}
    {opt.description && (
      <p className="relative z-10 m-0 text-[11px] leading-relaxed text-muted-foreground">
        {opt.description}
      </p>
    )}
  </button>
);

export function StepperChoices({ value, onChange, options, label }: StepperChoicesProps) {
  const layoutId = `sf-choice-${useId()}`;
  const reducedMotion = Boolean(useReducedMotion());
  return (
    <fieldset
      data-slot="stepper-choices"
      aria-label={label}
      className="m-0 grid grid-cols-1 gap-2 border-0 p-0 @min-[28rem]/sf:grid-cols-3"
    >
      {options.map((opt) => (
        <StepperChoiceCard
          key={opt.value}
          opt={opt}
          active={opt.value === value}
          layoutId={layoutId}
          reducedMotion={reducedMotion}
          onSelect={() => onChange(opt.value)}
        />
      ))}
    </fieldset>
  );
}

export function StepperReview({ rows, onEdit, labels }: StepperReviewProps) {
  return (
    <dl
      data-slot="stepper-review"
      className="m-0 divide-y divide-border/70 rounded-xl border border-border/80 bg-muted/25"
    >
      {rows.map((row) => (
        <div key={row.label} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
          <div className="min-w-0">
            <dt className="text-[11px] font-medium text-muted-foreground">{row.label}</dt>
            <dd className="m-0 mt-0.5 truncate text-[13px] font-medium text-foreground">
              {row.value}
            </dd>
          </div>
          {row.step !== undefined && onEdit && (
            <button
              type="button"
              onClick={() => onEdit(row.step!)}
              className="shrink-0 cursor-pointer border-0 bg-transparent text-xs font-medium text-foreground underline-offset-2 hover:underline"
            >
              {labels?.edit ?? DEFAULT_STEPPER_REVIEW_LABELS.edit}
            </button>
          )}
        </div>
      ))}
    </dl>
  );
}
export const DEFAULT_STEPPER_FORM_LABELS: StepperFormLabels = {
  form: "多步骤表单",
  back: "上一步",
  continue: "继续",
  submit: "完成创建",
  submitting: "提交中…",
  submitError: "提交失败，请重试",
  stepProgress: (current, total, title) => `步骤 ${current} / ${total} · ${title}`,
};

export const DEFAULT_STEPPER_FIELD_LABELS: StepperFieldLabels = { optional: "选填" };

export const DEFAULT_STEPPER_TAGS_LABELS: StepperTagsLabels = {
  input: "添加邮箱标签",
  remove: (item) => `移除 ${item}`,
  maxReached: (max) => `最多添加 ${max} 项`,
  tooLong: "邮箱地址过长",
  invalid: "邮箱格式不正确",
};

export const DEFAULT_STEPPER_REVIEW_LABELS: StepperReviewLabels = { edit: "修改" };

/** 默认邮箱格式校验：返回错误文案或 null */
export function validateEmail(
  raw: string,
  labels: Pick<StepperTagsLabels, "tooLong" | "invalid">,
): string | null {
  const trimmed = raw.trim();
  if (trimmed.length > 120) return labels.tooLong;
  const at = trimmed.indexOf("@");
  const dot = at > 0 ? trimmed.indexOf(".", at + 2) : -1;
  if (at <= 0 || dot <= at + 1 || dot >= trimmed.length - 1 || trimmed.includes(" ")) {
    return labels.invalid;
  }
  return null;
}
interface StepItemProps {
  title: string;
  idx: number;
  activeStep: number;
  allDone: boolean;
  disabled?: boolean;
  onJump: (idx: number) => void;
}

const StepperStepItem = ({ title, idx, activeStep, allDone, disabled, onJump }: StepItemProps) => {
  const done = idx < activeStep;
  const current = idx === activeStep;
  const barTone = allDone ? "bg-success" : done || current ? "bg-(--ui-trail)" : "bg-border";
  const checkTone = allDone ? "text-success" : "text-(--ui-trail)";
  return (
    <li aria-current={current ? "step" : undefined} className="grid min-w-0 gap-1.5">
      <span
        aria-hidden="true"
        className={cn(
          "h-0.5 w-full rounded-full transition-colors group-data-[surface=classic]/sf:hidden",
          barTone,
        )}
      />
      {done ? (
        <button
          type="button"
          disabled={disabled}
          onClick={() => onJump(idx)}
          className="flex min-w-0 cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-left text-[11px] font-medium text-foreground hover:text-(--ui-trail)"
        >
          <Check
            className={cn("size-3 shrink-0", checkTone)}
            strokeWidth={2.5}
            aria-hidden="true"
          />
          <span className="truncate">{title}</span>
        </button>
      ) : (
        <span
          className={cn(
            "flex min-w-0 items-center gap-1 text-[11px] font-medium",
            current ? "text-foreground" : "text-muted-foreground",
          )}
        >
          <span className={cn(current ? "font-semibold text-foreground" : "text-muted-foreground")}>
            {idx + 1}
          </span>
          <span className="truncate">{title}</span>
        </span>
      )}
    </li>
  );
};

const StepperHeaderBar = <V,>({
  steps,
  activeStep,
  disabled,
  stepProgress,
  onJump,
}: {
  steps: readonly StepperStepConfig<V>[];
  activeStep: number;
  disabled?: boolean;
  stepProgress: StepperFormLabels["stepProgress"];
  onJump: (idx: number) => void;
}) => {
  const allDone = activeStep >= steps.length;
  return (
    <div data-slot="stepper-form-steps" className={sfStepBar}>
      <ol
        style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
        className="m-0 hidden list-none gap-2.5 p-0 @min-[26rem]/sf:grid"
      >
        {steps.map((item, idx) => (
          <StepperStepItem
            key={item.id}
            title={item.title}
            idx={idx}
            activeStep={activeStep}
            allDone={allDone}
            disabled={disabled}
            onJump={onJump}
          />
        ))}
      </ol>
      <p className="m-0 text-xs font-medium text-foreground @min-[26rem]/sf:hidden">
        {stepProgress(
          Math.min(activeStep + 1, steps.length),
          steps.length,
          steps[Math.min(activeStep, steps.length - 1)]?.title ?? "",
        )}
      </p>
    </div>
  );
};

interface StepperFooterProps {
  canGoBack: boolean;
  backLabel: string;
  submitError: string | null;
  submitting: boolean;
  disabled?: boolean;
  primaryLabel: string;
  onBack: () => void;
  onNext: () => void;
}

const StepperBackButton = ({
  label,
  disabled,
  onBack,
}: {
  label: string;
  disabled?: boolean;
  onBack: () => void;
}) => (
  <button
    type="button"
    disabled={disabled}
    onClick={onBack}
    className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground hover:bg-accent disabled:cursor-not-allowed disabled:opacity-45 group-data-[surface=classic]/sf:rounded-full"
  >
    {label}
  </button>
);

const StepperFooter = ({
  canGoBack,
  backLabel,
  submitError,
  submitting,
  disabled,
  primaryLabel,
  onBack,
  onNext,
}: StepperFooterProps) => (
  <div
    data-slot="stepper-form-footer"
    className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 px-5 py-3"
  >
    <div>
      {canGoBack && <StepperBackButton label={backLabel} disabled={disabled} onBack={onBack} />}
    </div>
    <div className="flex items-center gap-2">
      {submitError && (
        <span role="alert" className="text-xs text-destructive">
          {submitError}
        </span>
      )}
      <button
        type="button"
        disabled={submitting || disabled}
        onClick={onNext}
        className={sfPrimaryBtn}
      >
        {submitting && (
          <LoaderCircle
            className="size-3.5 animate-spin motion-reduce:animate-none"
            aria-hidden="true"
          />
        )}
        <span>{primaryLabel}</span>
      </button>
    </div>
  </div>
);

const StepperMotionViewport = ({
  paneKey,
  dir,
  isSuccess,
  reducedMotion,
  children,
}: {
  paneKey: string;
  dir: number;
  isSuccess: boolean;
  reducedMotion: boolean;
  children: ReactNode;
}) => {
  const initial = reducedMotion
    ? false
    : isSuccess
      ? { opacity: 0, y: 10 }
      : { opacity: 0, x: dir * 20 };
  const transition = reducedMotion
    ? { duration: 0 }
    : { duration: 0.24, ease: [0.22, 1, 0.36, 1] as const };
  return (
    <div className="overflow-hidden">
      <motion.div
        key={paneKey}
        initial={initial}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={transition}
      >
        {children}
      </motion.div>
    </div>
  );
};

export function StepperSuccess({
  title,
  description,
  actionLabel = "重新创建",
  onAction,
}: StepperSuccessProps) {
  const reducedMotion = Boolean(useReducedMotion());
  return (
    <div className="flex flex-col items-center gap-3 px-5 py-9 text-center">
      <motion.span
        initial={reducedMotion ? false : { scale: 0.45, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={
          reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 24 }
        }
        className="inline-flex size-10 items-center justify-center rounded-full bg-success/16 text-success group-data-[surface=classic]/sf:bg-foreground group-data-[surface=classic]/sf:text-background"
      >
        <svg viewBox="0 0 20 20" fill="none" className="size-5" aria-hidden="true">
          <motion.path
            d="M4.5 10.5 8.2 14.2 15.5 6.2"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={reducedMotion ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={reducedMotion ? { duration: 0 } : { duration: 0.32, delay: 0.12 }}
          />
        </svg>
      </motion.span>
      <div className="grid gap-1">
        <p className="m-0 text-base font-semibold text-foreground">{title}</p>
        {description && <p className="m-0 text-xs text-muted-foreground">{description}</p>}
      </div>
      {onAction && (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-border bg-card px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-accent group-data-[surface=classic]/sf:rounded-full"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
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
