/**
 * DitherLoader 组件目录的出口。
 */
export { buildDitherFrames } from "./dither-frames.js";
export { DITHER_FRAME_COUNT, DITHER_GRID } from "./dither-loader.variants.js";
export { DitherLoader } from "./dither-loader.js";
export type {
  DitherLoaderLabels,
  DitherLoaderProps,
  DitherLoaderTone,
} from "./dither-loader.types.js";
export { DEFAULT_DITHER_LOADER_LABELS, DITHER_LOADER_CYCLE_MS } from "./dither-loader.variants.js";
