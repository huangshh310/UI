"use client";

import { cn } from "@matt-ui/utils";
import { X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { createContext, useContext, useId, useState, type KeyboardEvent } from "react";
import type {
  StepperChoicesProps,
  StepperFieldProps,
  StepperInputProps,
  StepperReviewProps,
  StepperTagsProps,
} from "./stepper-form.types.js";
import { sfInputShell } from "./stepper-form.variants.js";

const FieldContext = createContext<{ id: string; invalid: boolean } | null>(null);

export function StepperField({ name, label, hint, optional, error, children }: StepperFieldProps) {
  const id = `sf-${name}-${useId()}`;
  const invalid = Boolean(error);

  return (
    <FieldContext.Provider value={{ id, invalid }}>
      <div className="grid grid-cols-1 min-w-0 gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor={id} className="text-xs font-medium text-foreground">
            {label}
          </label>
          {optional && <span className="text-[11px] text-muted-foreground">选填</span>}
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
    <div data-invalid={ctx?.invalid ? "true" : "false"} className={sfInputShell}>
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

function defaultEmailValidate(raw: string): string | null {
  const trimmed = raw.trim();
  if (trimmed.length > 120) return "邮箱地址过长";
  const at = trimmed.indexOf("@");
  const dot = at > 0 ? trimmed.indexOf(".", at + 2) : -1;
  if (at <= 0 || dot <= at + 1 || dot >= trimmed.length - 1 || trimmed.includes(" ")) {
    return "邮箱格式不正确";
  }
  return null;
}

const TagChip = ({ item, onRemove }: { item: string; onRemove: () => void }) => (
  <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-foreground">
    <span>{item}</span>
    <button
      type="button"
      aria-label={`移除 ${item}`}
      onClick={onRemove}
      className="inline-flex cursor-pointer border-0 bg-transparent p-0 text-muted-foreground hover:text-foreground"
    >
      <X className="size-3" aria-hidden="true" />
    </button>
  </span>
);

function useStepperTagsState(
  value: string[],
  onChange: (next: string[]) => void,
  validate: (item: string) => string | null,
  max: number,
) {
  const [draft, setDraft] = useState("");
  const [tagError, setTagError] = useState<string | null>(null);

  const commitItem = (raw: string) => {
    const clean = raw.trim();
    if (!clean) return;
    if (value.length >= max) return setTagError(`最多添加 ${max} 项`);
    const err = validate(clean);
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
  const {
    value,
    onChange,
    validate = defaultEmailValidate,
    max = 10,
    placeholder = "name@company.com",
    ariaLabel = "添加邮箱标签",
  } = props;
  const ctx = useContext(FieldContext);
  const s = useStepperTagsState(value, onChange, validate, max);

  return (
    <div className="grid grid-cols-1 min-w-0 gap-1">
      <div
        data-invalid={Boolean(s.tagError || ctx?.invalid)}
        className="flex min-h-9 flex-wrap items-center gap-1.5 rounded-lg border border-border bg-background px-2 py-1.5 focus-within:border-(--ui-trail) focus-within:ring-2 focus-within:ring-(--ui-trail)/20"
      >
        {value.map((item) => (
          <TagChip
            key={item}
            item={item}
            onRemove={() => onChange(value.filter((v) => v !== item))}
          />
        ))}
        <input
          id={ctx?.id}
          type="text"
          value={s.draft}
          aria-label={ariaLabel}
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
    className="relative grid cursor-pointer content-start gap-1.5 rounded-xl border border-border bg-card p-3 text-left transition-colors hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-ring"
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

export function StepperReview({ rows, onEdit }: StepperReviewProps) {
  return (
    <dl className="m-0 divide-y divide-border/70 rounded-xl border border-border/80 bg-muted/25">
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
              修改
            </button>
          )}
        </div>
      ))}
    </dl>
  );
}
