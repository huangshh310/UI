/**
 * VoiceRecorder 示例数据与状态文案配置。
 */
export const VOICE_RECORDER_DEMO_DATA = {
  initialElapsedMs: 12_400,
  busyErrorMessage: "麦克风被占用，请检查其他应用",
  systemErrorMessage: "麦克风被系统占用",
  permissionErrorMessage: "无法访问麦克风",
  idleHint: "点击「使用麦克风」，授权后对它说话",
} as const;
