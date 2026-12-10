"use client";

/**
 * 示例：纵向步骤条——带步骤描述与内容面板内嵌，演示 linear 线性约束。
 */
import { useState } from "react";
import {
  Stepper,
  StepperContent,
  StepperItem,
  StepperSeparator,
  StepperTrigger,
} from "@matt-ui/ui";

const PIPELINE_STEPS = [
  {
    title: "拉取代码",
    description: "检出 main 分支最新提交",
    content: "克隆仓库并解析流水线配置，检出提交 9f3a21c。",
  },
  {
    title: "安装依赖",
    description: "恢复缓存并安装 workspace 依赖",
    content: "命中依赖缓存，安装耗时 12 秒。",
  },
  {
    title: "构建产物",
    description: "并行构建全部子包",
    content: "构建进行中：packages/ui 编译完成 68%。",
  },
  {
    title: "部署预发",
    description: "滚动更新预发环境实例",
    content: "等待构建完成后自动开始部署。",
  },
];

export default function StepperVerticalDemo() {
  const [value, setValue] = useState(1);

  return (
    <div className="w-full max-w-md">
      <Stepper
        value={value}
        onValueChange={setValue}
        orientation="vertical"
        linear
        aria-label="发布流水线"
      >
        {PIPELINE_STEPS.map((step, index) => (
          <StepperItem
            key={step.title}
            step={index}
            title={step.title}
            description={step.description}
          >
            <StepperTrigger />
            {index < PIPELINE_STEPS.length - 1 && <StepperSeparator />}
            <StepperContent step={index} className="pb-2 ps-11 text-muted-foreground">
              {step.content}
            </StepperContent>
          </StepperItem>
        ))}
      </Stepper>
      <p className="mt-3 text-xs text-muted-foreground">
        linear 模式已开启：只有已完成步骤与紧邻的下一步可以点击，未就绪的后续步骤自动禁用。
      </p>
    </div>
  );
}
