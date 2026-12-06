"use client";

/**
 * VoiceInputButton：点击麦克风按钮后拉伸为带声波与计时的录音胶囊，停止后收缩为逐词上浮的转写文本气泡。
 */
import { UxElement } from "../ux-element/index.js";
import { VOICE_INPUT_BUTTON_SPEC } from "./voice-input-button.data.js";
import type { VoiceInputButtonProps } from "./voice-input-button.types.js";

export const VoiceInputButton = (props: VoiceInputButtonProps) => (
  <UxElement spec={VOICE_INPUT_BUTTON_SPEC} {...props} />
);
