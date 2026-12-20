/**
 * ReasoningEffort 的默认文案与文案上下文：选择器合并 labels 后经上下文下发到各形态子组件。
 */
import { createContext, useContext } from "react";
import type { ReasoningEffortLabels } from "./reasoning-effort.types.js";

export const DEFAULT_REASONING_EFFORT_LABELS: ReasoningEffortLabels = {
  group: "推理深度",
  stepped: "推理深度",
  segmented: "推理深度分段选项",
  cards: "推理深度对比卡片",
  dial: "推理深度旋钮",
  spectrum: "共振频谱档位",
  orbit: "星轨跃迁档位",
  rack: "航空拨片档位",
  rackStage: (stage, label) => `阶段 ${stage}：${label}`,
  matrix: "点阵脉冲档位",
  popoverTrigger: (label) => `推理深度：${label}`,
  popoverTitle: "推理深度预算",
  popoverScale: "速度 ↔ 深度",
  iconTrigger: (label) => `推理深度：${label}，点击切换下一档`,
  budgetTitle: "思考预算",
  budgetTrack: "思考预算深度",
  budgetTokens: "预计思考量",
  budgetTokensValue: (budget) => `${budget} tokens`,
  budgetLatency: "预计等待",
};

export const ReasoningEffortLabelsContext = createContext<ReasoningEffortLabels>(
  DEFAULT_REASONING_EFFORT_LABELS,
);

/** 各形态子组件读取已合并的文案 */
export const useEffortLabels = () => useContext(ReasoningEffortLabelsContext);
