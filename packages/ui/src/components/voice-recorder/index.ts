/**
 * VoiceRecorder 组件目录的出口。
 */
export { formatVoiceDuration } from "./format-duration.js";
export { useVoiceLevels } from "./use-voice-levels.js";
export { VoiceRecorder } from "./voice-recorder.js";
export type {
  VoiceLevels,
  VoiceLevelsRef,
  VoiceRecorderLabels,
  VoiceRecorderProps,
  VoiceRecorderState,
} from "./voice-recorder.types.js";
export { DEFAULT_VOICE_RECORDER_LABELS } from "./voice-recorder.variants.js";
