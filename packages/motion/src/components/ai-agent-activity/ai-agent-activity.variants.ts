import type {
  AiAgentActivityStatus,
  AiAgentActivityType,
  AiAgentActivityVariant,
} from "./ai-agent-activity.types.js";

export const ACTIVITY_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const ACTIVITY_COLLAPSE_TRANSITION = {
  duration: 0.2,
  ease: [0.22, 1, 0.36, 1] as const,
};

export const ACTIVITY_SHELL_VARIANT: Record<AiAgentActivityVariant, string> = {
  card: "rounded-2xl border border-solid border-border/85 bg-card shadow-sm",
  ghost: "border-0 bg-transparent",
  glass:
    "rounded-2xl border border-solid border-border/85 bg-popover/90 shadow-sm backdrop-blur-xl",
};

export const ACTIVITY_STATUS_CIRCLE: Record<AiAgentActivityStatus, string> = {
  running:
    "border border-solid border-foreground/25 bg-foreground/[0.06] text-foreground shadow-2xs",
  success: "border border-solid border-success/30 bg-success/12 text-success",
  error: "border border-solid border-destructive/35 bg-destructive/10 text-destructive",
  cancelled: "border border-solid border-border bg-muted/60 text-muted-foreground",
  pending: "border border-solid border-border/90 bg-background text-muted-foreground",
};

export const ACTIVITY_TYPE_LABELS: Record<AiAgentActivityType, string> = {
  thinking: "思考",
  searching: "检索",
  reading: "读取",
  writing: "写入",
  tool_execution: "工具",
  api_request: "请求",
  database_query: "查询",
  code_execution: "代码",
  completed: "完成",
  failed: "失败",
  cancelled: "取消",
};
