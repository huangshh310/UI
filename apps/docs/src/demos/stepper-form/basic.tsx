"use client";

import { StepperForm, StepperSuccess } from "@matt-ui/motion";
import { INITIAL_FORM_VALUES, WORKSPACE_STEPS, type WorkspaceFormValues } from "./data";

function renderBasicSuccess(values: WorkspaceFormValues, reset: () => void) {
  return (
    <StepperSuccess
      title={`工作区「${values.name}」已创建`}
      description={`访问入口 matt.ai/${values.slug} 已就绪，邀请邮件已发送。`}
      actionLabel="继续创建新工作区"
      onAction={reset}
    />
  );
}

export default function StepperFormBasicDemo() {
  return (
    <div className="mx-auto w-full max-w-[540px]">
      <StepperForm
        title="新建工作区流程"
        steps={WORKSPACE_STEPS}
        defaultValues={INITIAL_FORM_VALUES}
        labels={{ submit: "创建工作区" }}
        success={renderBasicSuccess}
        surface="clean"
      />
    </div>
  );
}
