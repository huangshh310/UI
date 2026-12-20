/**
 * HeroBentoBlock 的默认文案。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { HeroBentoBlockLabels } from "./hero-bento-block.types.js";

export const DEFAULT_HERO_BENTO_BLOCK_LABELS: HeroBentoBlockLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无特性内容",
  primaryAction: "开始使用",
  secondaryAction: "了解更多",
};
