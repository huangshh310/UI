/**
 * Stepper 的键盘漫游：方向键/Home/End 在可用触发器间移动焦点，禁用步骤自动跳过。
 */
import type { KeyboardEvent } from "react";
import type { StepperOrientation } from "./stepper.types.js";

const resolveNextIndex = (key: string, index: number, length: number) => {
  if (key === "ArrowRight" || key === "ArrowDown") return (index + 1) % length;
  if (key === "ArrowLeft" || key === "ArrowUp") return (index - 1 + length) % length;
  if (key === "Home") return 0;
  if (key === "End") return length - 1;
  return null;
};

const isHandledKey = (key: string, orientation: StepperOrientation) => {
  if (key === "Home" || key === "End") return true;
  if (orientation === "horizontal") return key === "ArrowRight" || key === "ArrowLeft";
  return key === "ArrowDown" || key === "ArrowUp";
};

export const handleStepperKeyDown = (
  event: KeyboardEvent<HTMLElement>,
  orientation: StepperOrientation,
) => {
  if (!isHandledKey(event.key, orientation)) return;
  const target = event.target as HTMLElement | null;
  if (!target || target.tagName !== "BUTTON") return;
  const triggers = Array.from(
    event.currentTarget.querySelectorAll<HTMLButtonElement>(
      '[data-slot="stepper-trigger"]:not(:disabled)',
    ),
  );
  const index = triggers.indexOf(target as HTMLButtonElement);
  if (index === -1) return;
  const next = resolveNextIndex(event.key, index, triggers.length);
  if (next === null) return;
  event.preventDefault();
  triggers[next]?.focus();
};
