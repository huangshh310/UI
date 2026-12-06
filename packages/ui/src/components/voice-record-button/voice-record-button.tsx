"use client";

/**
 * VoiceRecordButton：按住麦克风开始录音并实时展现音量波形，左滑可抛入垃圾桶取消录音，松手则直接发送语音消息。
 */
import { UxElement } from "../ux-element/index.js";
import { VOICE_RECORD_BUTTON_SPEC } from "./voice-record-button.data.js";
import type { VoiceRecordButtonProps } from "./voice-record-button.types.js";

export const VoiceRecordButton = (props: VoiceRecordButtonProps) => (
  <UxElement spec={VOICE_RECORD_BUTTON_SPEC} {...props} />
);
