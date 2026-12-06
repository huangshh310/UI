"use client";

/**
 * AutomationFlow：可视化自动化分流工作流，点击运行后光点沿连线穿梭驱动 AI 分类与并行通知节点。
 */
import { UxElement } from "../ux-element/index.js";
import { AUTOMATION_FLOW_SPEC } from "./automation-flow.data.js";
import type { AutomationFlowProps } from "./automation-flow.types.js";

export const AutomationFlow = (props: AutomationFlowProps) => (
  <UxElement spec={AUTOMATION_FLOW_SPEC} {...props} />
);
