import type { AiLoadingPattern } from "@matt-ui/ui";

export interface LoadingPatternDemoItem {
  id: AiLoadingPattern;
  label: string;
  verb: string;
  detail: string;
}

export const LOADING_PATTERNS: LoadingPatternDemoItem[] = [
  { id: "drive", label: "Drive", verb: "推演中", detail: "正在分析 6 个关联模块与类型契约" },
  { id: "dots", label: "Dots", verb: "检索中", detail: "正在扫描 18 份设计规范与语义 Token" },
  { id: "orbit", label: "Orbit", verb: "规划中", detail: "正在编排多步骤工具调用与校验顺序" },
  { id: "surfer", label: "Surfer", verb: "生成中", detail: "正在流式组织结构化回答与代码示例" },
];

export const LIVE_LOADING_STEPS = ["正在梳理上下文", "正在核对类型契约", "正在组织结构化回答"];

export const THINKING_PHASES = [
  "正在理解问题",
  "正在检索相关文档",
  "正在核对类型契约",
  "正在组织回答",
];

export const THINKING_PHASE_LOG = [
  "读取问题：结算链路压测超时",
  "检索：库存分片与事件驱动改造记录",
  "核对：下单服务与库存服务的类型契约",
  "组织：按收益与回滚成本排序建议",
];
