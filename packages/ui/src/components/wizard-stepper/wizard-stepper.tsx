"use client";

/**
 * WizardStepper：分步向导步骤条，前进时连接线填满并把已完成圆圈转为对勾，内容按方向滑入且支持点旧步骤回退。
 */
import { UxElement } from "../ux-element/index.js";
import { WIZARD_STEPPER_SPEC } from "./wizard-stepper.data.js";
import type { WizardStepperProps } from "./wizard-stepper.types.js";

export const WizardStepper = (props: WizardStepperProps) => (
  <UxElement spec={WIZARD_STEPPER_SPEC} {...props} />
);
