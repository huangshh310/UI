"use client";

import { StepperForm, StepperSuccess } from "@matt-ui/motion";
import { useState } from "react";
import { INITIAL_FORM_VALUES, WORKSPACE_STEPS, type WorkspaceFormValues } from "./data";

function renderSuccess(done: WorkspaceFormValues, reset: () => void) {
  return <StepperSuccess title={`工作区「${done.name}」已创建`} onAction={reset} />;
}

/** 受控用法：步骤与表单值由使用者持有，可同步到路由、草稿存储或外部状态 */
export default function StepperFormControlledDemo() {
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<WorkspaceFormValues>(INITIAL_FORM_VALUES);

  return (
    <div className="mx-auto grid w-full max-w-[540px] gap-2">
      <StepperForm
        title="受控工作区向导"
        steps={WORKSPACE_STEPS}
        step={step}
        onStepChange={setStep}
        values={values}
        defaultValues={INITIAL_FORM_VALUES}
        onValuesChange={setValues}
        onComplete={() => new Promise((resolve) => setTimeout(resolve, 600))}
        success={renderSuccess}
        labels={{ submit: "创建工作区" }}
      />
      <output className="min-h-4 text-xs text-muted-foreground">
        当前步骤 {step + 1} · 工作区 {values.name || "未命名"} · 成员 {values.members.length} 位
      </output>
    </div>
  );
}
