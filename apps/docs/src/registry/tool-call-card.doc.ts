import { ToolCallCardBasic } from "@/demos/tool-call-card/basic";
import { ToolCallCardClassic } from "@/demos/tool-call-card/classic";
import type { ComponentDoc } from "./registry.types";

export const TOOL_CALL_CARD_DOC: ComponentDoc = {
  slug: "tool-call-card",
  name: "Tool Call Card",
  category: "ai",
  registryName: "tool-call-card",
  createdAt: "2026-12-20",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  description:
    "可折叠的工具调用卡片与调用分组容器，展示执行状态、耗时、入参/出参 JSON 载荷及异常自动展开与一键重试按钮。",
  usage: `import { ToolCallCard, ToolCallGroup } from "@/components/ui/tool-call-card";

export function Demo() {
  return (
    <ToolCallGroup defaultOpen label="已执行 2 项工具调用">
      <ToolCallCard
        name="search_docs"
        status="success"
        duration={320}
        args={{ query: "权限模型" }}
        result={{ hits: 4 }}
      />
    </ToolCallGroup>
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 分组折叠与失败重试",
      description:
        "在 ToolCallGroup 中组合成功与失败调用，失败卡片默认展开错误信息并支持点击重试恢复。",
      file: "tool-call-card/basic.tsx",
      Demo: ToolCallCardBasic,
    },
    {
      slug: "classic",
      name: "Classic · 托盘分组与运行中状态",
      description: "Classic 外托盘外观，展示运行中（running）与已展开结果的组合视图。",
      file: "tool-call-card/classic.tsx",
      Demo: ToolCallCardClassic,
      directory: false,
    },
  ],
  api: [
    {
      name: "name / status",
      type: 'string / "running" | "success" | "error"',
      defaultValue: "必填",
      description: "工具名称与当前执行状态。",
    },
    {
      name: "args / result / error",
      type: "unknown / unknown / string",
      defaultValue: "undefined",
      description: "展开后展示的入参、返回结果与错误提示。",
    },
    {
      name: "duration / startedAt",
      type: "number / number",
      defaultValue: "undefined",
      description: "已完成耗时（ms）或运行中起始时间戳。",
    },
    {
      name: "open / defaultOpen / openOnError",
      type: "boolean",
      defaultValue: "false / false / false",
      description: "受控或非受控展开状态及错误自动展开开关。",
    },
    {
      name: "onRetry / surface",
      type: '() => void / "clean" | "classic"',
      defaultValue: "undefined / 'clean'",
      description: "错误状态重试回调与外观模式。",
    },
  ],
  accessibility: [
    "折叠头部采用原生 button 并暴露 aria-expanded，代码预览区域支持键盘聚焦滚动。",
    "错误与重试控件具备高对比度文本与清晰键盘焦点环，遵循 prefers-reduced-motion。",
  ],
};
