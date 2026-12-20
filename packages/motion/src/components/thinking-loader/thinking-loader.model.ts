/**
 * ThinkingLoader 的默认文案。
 */
import type { ThinkingLoaderLabels } from "./thinking-loader.types.js";

export const DEFAULT_THINKING_LOADER_LABELS: ThinkingLoaderLabels = {
  phases: ["思考中", "检索资料", "阅读来源", "生成回复"],
  done: (seconds) => `已思考 ${seconds} 秒`,
};
