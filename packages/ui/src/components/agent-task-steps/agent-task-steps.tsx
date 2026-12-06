"use client";

/**
 * AgentTaskSteps：以纵向步骤条实时展示 AI 代理执行流程，连线向下推进并逐项完成与汇总耗时。
 */
import { UxElement } from "../ux-element/index.js";
import { AGENT_TASK_STEPS_SPEC } from "./agent-task-steps.data.js";
import type { AgentTaskStepsProps } from "./agent-task-steps.types.js";

export const AgentTaskSteps = (props: AgentTaskStepsProps) => (
  <UxElement spec={AGENT_TASK_STEPS_SPEC} {...props} />
);
