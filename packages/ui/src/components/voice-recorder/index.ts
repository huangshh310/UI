/**
 * VoiceRecorder 组件目录的出口。
 */
export { formatVoiceDuration } from "./format-duration.js";
export { useVoiceLevels } from "./use-voice-levels.js";
export { VoiceNote } from "./voice-note.js";
export { DEFAULT_VOICE_NOTE_LABELS, VN_DEFAULT_RATES } from "./voice-note.model.js";
export type {
  VoiceNoteData,
  VoiceNoteHandle,
  VoiceNoteLabels,
  VoiceNoteProps,
  VoiceNoteWord,
} from "./voice-note.types.js";
export { VoiceRecorder } from "./voice-recorder.js";
export type {
  VoiceLevels,
  VoiceLevelsRef,
  VoiceRecorderLabels,
  VoiceRecorderProps,
  VoiceRecorderState,
} from "./voice-recorder.types.js";
export { DEFAULT_VOICE_RECORDER_LABELS } from "./voice-recorder.variants.js";
