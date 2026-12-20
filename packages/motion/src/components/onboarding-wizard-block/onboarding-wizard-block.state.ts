/**
 * OnboardingWizardBlock 的受控 / 非受控状态：表单值与当前步骤。
 */
import { useState } from "react";
import { clampStep, createInitialValue } from "./onboarding-wizard-block.model.js";
import type {
  OnboardingValue,
  OnboardingWizardBlockProps,
} from "./onboarding-wizard-block.types.js";

export const useWizardValue = ({
  value,
  defaultValue,
  regions,
  onValueChange,
}: Pick<OnboardingWizardBlockProps, "value" | "defaultValue" | "regions" | "onValueChange">) => {
  const [inner, setInner] = useState(() => createInitialValue(defaultValue, regions));
  const current = value ?? inner;
  const patch = (next: Partial<OnboardingValue>) => {
    const merged = { ...current, ...next };
    if (value === undefined) setInner(merged);
    onValueChange?.(merged);
  };
  return { value: current, patch };
};

export const useWizardStep = ({
  step,
  defaultStep,
  onStepChange,
}: Pick<OnboardingWizardBlockProps, "step" | "defaultStep" | "onStepChange">) => {
  const [inner, setInner] = useState(() => clampStep(defaultStep ?? 0));
  const go = (next: number) => {
    const target = clampStep(next);
    if (step === undefined) setInner(target);
    onStepChange?.(target);
  };
  return { step: clampStep(step ?? inner), go };
};
