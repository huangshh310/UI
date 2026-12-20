import type { TurnCelebrationStep } from "@matt-ui/ui";

export const RELEASE_STEPS_DEMO: TurnCelebrationStep[] = [
  { id: "deps", label: "检查依赖" },
  { id: "tests", label: "运行测试" },
  { id: "build", label: "构建产物" },
  { id: "release", label: "发布版本" },
];

export const CODE_REVIEW_PLAN_DEMO: TurnCelebrationStep[] = [
  { id: "read", label: "读取变更" },
  { id: "review", label: "审查代码" },
  { id: "report", label: "整理意见" },
];
