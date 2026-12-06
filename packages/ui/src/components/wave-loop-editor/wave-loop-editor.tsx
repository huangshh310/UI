"use client";

/**
 * WaveLoopEditor：用于在音频波形上标记循环播放区间的编辑器，拖动左右手柄实时重算时长并支持开启局部循环。
 */
import { UxElement } from "../ux-element/index.js";
import { WAVE_LOOP_EDITOR_SPEC } from "./wave-loop-editor.data.js";
import type { WaveLoopEditorProps } from "./wave-loop-editor.types.js";

export const WaveLoopEditor = (props: WaveLoopEditorProps) => (
  <UxElement spec={WAVE_LOOP_EDITOR_SPEC} {...props} />
);
