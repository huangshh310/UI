/**
 * WorkTicker 组件目录的出口。
 */
export { tickTextContent } from "./second-tick.js";
export { useWorkTicker } from "./use-work-ticker.js";
export { formatElapsed, WorkTicker, WorkTickerElapsed } from "./work-ticker.js";
export type {
  WorkTickerElapsedProps,
  WorkTickerItem,
  WorkTickerProps,
} from "./work-ticker.types.js";
export { WORK_TICKER_HOLD_MS, WORK_TICKER_TICK_MS } from "./work-ticker.variants.js";
