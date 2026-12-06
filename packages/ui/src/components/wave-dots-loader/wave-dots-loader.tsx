"use client";

/**
 * WaveDotsLoader：按住麦克风时五个圆点随人声响度上下拉伸，松手化为波浪思考加载态并逐字输出转写结果。
 */
import { UxElement } from "../ux-element/index.js";
import { WAVE_DOTS_LOADER_SPEC } from "./wave-dots-loader.data.js";
import type { WaveDotsLoaderProps } from "./wave-dots-loader.types.js";

export const WaveDotsLoader = (props: WaveDotsLoaderProps) => (
  <UxElement spec={WAVE_DOTS_LOADER_SPEC} {...props} />
);
