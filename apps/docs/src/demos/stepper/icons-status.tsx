"use client";

/**
 * 示例：图标指示器 + 当前步骤 loading 态，模拟逐步执行的部署流程。
 */
import { CloudUpload, Package, Rocket, Server } from "lucide-react";
import { useState } from "react";
import {
  Stepper,
  StepperContent,
  StepperItem,
  StepperSeparator,
  StepperTrigger,
} from "@matt-ui/ui";

const DEPLOY_STEPS = [
  { title: "打包镜像", icon: <Package className="size-3.5" /> },
  { title: "上传仓库", icon: <CloudUpload className="size-3.5" /> },
  { title: "更新服务", icon: <Server className="size-3.5" /> },
  { title: "全量发布", icon: <Rocket className="size-3.5" /> },
];

const statusText = (loading: boolean, finished: boolean, title: string) => {
  if (loading) return `正在执行「${title}」`;
  if (finished) return "全部步骤执行完毕，服务已上线。";
  return `待执行：${title}`;
};

export default function StepperIconsStatusDemo() {
  const [value, setValue] = useState(0);
  const [loading, setLoading] = useState(false);
  const finished = value >= DEPLOY_STEPS.length - 1 && !loading;

  const advance = () => {
    if (loading || value >= DEPLOY_STEPS.length - 1) return;
    setLoading(true);
    setTimeout(() => {
      setValue((v) => Math.min(DEPLOY_STEPS.length - 1, v + 1));
      setLoading(false);
    }, 900);
  };

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <Stepper value={value} onValueChange={setValue} aria-label="部署流程">
        {DEPLOY_STEPS.map((step, index) => (
          <StepperItem key={step.title} step={index} title={step.title} icon={step.icon}>
            <StepperTrigger loading={loading && index === value} />
            {index < DEPLOY_STEPS.length - 1 && <StepperSeparator />}
          </StepperItem>
        ))}
        <StepperContent step={value} className="mt-4 text-xs text-muted-foreground">
          {statusText(loading, finished, DEPLOY_STEPS[value]?.title ?? "")}
        </StepperContent>
      </Stepper>

      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={loading || finished}
          onClick={advance}
          className="h-8 appearance-none rounded-lg border-0 bg-primary px-3 font-sans text-[13px] font-medium text-primary-foreground outline-none transition-opacity duration-(--ui-duration-fast) not-disabled:cursor-pointer not-disabled:hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-45 motion-reduce:transition-none"
        >
          {finished ? "部署完成" : loading ? "执行中…" : "执行当前步骤"}
        </button>
      </div>
    </div>
  );
}
