"use client";

import { StepperForm, StepperSuccess } from "@matt-ui/motion";
import { INITIAL_FORM_VALUES, WORKSPACE_STEPS, type WorkspaceFormValues } from "./data";

function renderClassicSuccess(values: WorkspaceFormValues, reset: () => void) {
  return <StepperSuccess title={`已激活 ${values.name}`} actionLabel="重新体验" onAction={reset} />;
}

export default function StepperFormClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[540px]">
      <StepperForm
        title="工作区向导（Classic）"
        steps={WORKSPACE_STEPS}
        defaultValues={INITIAL_FORM_VALUES}
        defaultStep={2}
        labels={{ submit: "完成配置" }}
        success={renderClassicSuccess}
        surface="classic"
      />
    </div>
  );
}
