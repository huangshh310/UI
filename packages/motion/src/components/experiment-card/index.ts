export { ExperimentCard } from "./experiment-card.js";
export {
  computeLeadSummary,
  computeRelativeLift,
  DEFAULT_EXPERIMENT_CARD_LABELS,
  findControlVariant,
  formatLift,
  resolveLiftSentiment,
  VARIANT_COLORS,
} from "./experiment-card.a-math.js";
export type { LeadSummary } from "./experiment-card.a-math.js";
export type {
  ExperimentAction,
  ExperimentCardBaseProps,
  ExperimentCardData,
  ExperimentCardLabels,
  ExperimentCardProps,
  ExperimentCardSurface,
  ExperimentMetric,
  ExperimentStatusTag,
  ExperimentTone,
  ExperimentVariant,
} from "./experiment-card.types.js";
export type { LiftSentiment } from "./experiment-card.variants.js";
