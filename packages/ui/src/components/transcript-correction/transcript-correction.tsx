"use client";

/**
 * TranscriptCorrection：逐词绑定时间戳的语音转写校对编辑器，点击波形下方任意错词即可就地修正而不打乱时间轴。
 */
import { UxElement } from "../ux-element/index.js";
import { TRANSCRIPT_CORRECTION_SPEC } from "./transcript-correction.data.js";
import type { TranscriptCorrectionProps } from "./transcript-correction.types.js";

export const TranscriptCorrection = (props: TranscriptCorrectionProps) => (
  <UxElement spec={TRANSCRIPT_CORRECTION_SPEC} {...props} />
);
