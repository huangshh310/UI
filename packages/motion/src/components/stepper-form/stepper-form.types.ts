import type { ComponentProps, InputHTMLAttributes, ReactNode } from "react";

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

export interface StepperFormProps<V> extends Omit<ComponentProps<"article">, "title"> {
  steps: StepperStepConfig<V>[];
  initialValues: V;
  onComplete?: (values: V) => void | Promise<void>;
  initialStep?: number;
  step?: number;
  onStepChange?: (step: number) => void;
  submitLabel?: string;
  submittingLabel?: string;
  backLabel?: string;
  continueLabel?: string;
  success?: (values: V, reset: () => void) => ReactNode;
  surface?: StepperFormSurface;
  title?: string;
}

export interface StepperFieldProps {
  name: string;
  label: string;
  hint?: string;
  optional?: boolean;
  error?: string;
  children: ReactNode;
}

export interface StepperInputProps extends InputHTMLAttributes<HTMLInputElement> {
  prefix?: string;
}

export interface StepperTagsProps {
  value: string[];
  onChange: (next: string[]) => void;
  validate?: (item: string) => string | null;
  max?: number;
  placeholder?: string;
  ariaLabel?: string;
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

export interface StepperReviewProps {
  rows: readonly StepperReviewRow[];
  onEdit?: (step: number) => void;
}

export interface StepperSuccessProps {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}
