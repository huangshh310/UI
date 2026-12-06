"use client";

/**
 * AiVoiceOrb：语音助手发光球体，每次点击在待机、倾听、思考与说话四种状态间平滑连续过渡。
 */
import { UxElement } from "../ux-element/index.js";
import { AI_VOICE_ORB_SPEC } from "./ai-voice-orb.data.js";
import type { AiVoiceOrbProps } from "./ai-voice-orb.types.js";

export const AiVoiceOrb = (props: AiVoiceOrbProps) => (
  <UxElement spec={AI_VOICE_ORB_SPEC} {...props} />
);
