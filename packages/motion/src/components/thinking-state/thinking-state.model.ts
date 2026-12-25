/**
 * ThinkingState 的默认文案。
 */
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { ThinkingStateLabels } from "./thinking-state.types.js";

export const DEFAULT_THINKING_STATE_LABELS: ThinkingStateLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无思考步骤",
  thinking: (seconds) => `思考中 ${seconds} 秒`,
  thought: (seconds) => `已思考 ${seconds} 秒`,
  done: "思考完成",
  minimal: "思考中",
  minimalDone: "思考完成",
  moreSources: (count) => `+${count} 更多`,
  lessSources: "收起",
};
