/**
 * 录音时长格式化：毫秒 → m:ss（秒位补零、向下取整，负数按 0 处理）。
 * 与 tabular-nums 等宽数字搭配，走字时数字宽度不抖动。
 */
export const formatVoiceDuration = (ms: number): string => {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
};
