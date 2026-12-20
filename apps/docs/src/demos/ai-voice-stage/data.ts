/**
 * AiVoiceStage 示例字幕。正式组件不内置任何对话内容，这里的文本只服务于展示站示例。
 */
import type { AiOrbState, AiVoiceSpeaker } from "@matt-ui/motion";

export interface VoiceCaptionSample {
  speaker: AiVoiceSpeaker;
  text: string;
}

/** 不同语音状态下的示例字幕 */
export const VOICE_CAPTIONS: Record<AiOrbState, VoiceCaptionSample> = {
  idle: { speaker: "assistant", text: "通话已暂停，取消静音后继续。" },
  listening: { speaker: "user", text: "明天东京天气怎么样？适合去代官山散步吗？" },
  thinking: { speaker: "user", text: "明天东京天气怎么样？适合去代官山散步吗？" },
  speaking: {
    speaker: "assistant",
    text: "“明天东京多云转晴，21°C，很适合上午去代官山散步，要我帮你记进日程吗？”",
  },
};

export const STUDIO_CAPTION =
  "“已将审批卡与 Diff 审阅视图统一为 1px 发丝边框，需要我顺手核对深色主题对比度吗？”";

export const NOTE_CAPTION = "帮我把刚才那三条产品想法按优先级排个序，放到周会纪要里。";
