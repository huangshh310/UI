import { MODEL_FIT_DOC } from "./model-fit.doc";
import { MODEL_PULL_DOC } from "./model-pull.doc";
import { MODEL_USAGE_DOC } from "./model-usage.doc";
import { PLAN_USAGE_METER_DOC } from "./plan-usage-meter.doc";
import { PROJECT_CARD_DOC } from "./project-card.doc";
import { PROMPT_LIBRARY_DOC } from "./prompt-library.doc";
import { SETUP_GUIDE_DOC } from "./setup-guide.doc";
import { STAT_CARD_DOC } from "./stat-card.doc";
import { STEPPER_FORM_DOC } from "./stepper-form.doc";
import { TOKEN_FORECAST_DOC } from "./token-forecast.doc";
import type { ComponentDoc } from "./registry.types";

/** 批量新增的 10 个独立交互与可视化组件文档清单 */
export const AFFECT_BATCH_DOCS: ComponentDoc[] = [
  MODEL_FIT_DOC,
  MODEL_PULL_DOC,
  MODEL_USAGE_DOC,
  PROJECT_CARD_DOC,
  PROMPT_LIBRARY_DOC,
  SETUP_GUIDE_DOC,
  STAT_CARD_DOC,
  STEPPER_FORM_DOC,
  TOKEN_FORECAST_DOC,
  PLAN_USAGE_METER_DOC,
];
