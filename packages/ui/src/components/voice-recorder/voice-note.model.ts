/**
 * VoiceNote 的时间格式化、38×7 点阵波形幅度推导与默认文案模型。
 */
import type { VoiceNoteLabels, VoiceNoteWord } from "./voice-note.types.js";

export const VN_COLS = 38;
export const VN_ROWS = 7;
export const VN_CENTER_ROW = 3;
export const VN_DEFAULT_RATES: readonly number[] = [1, 1.5, 2];

export const DEFAULT_VOICE_NOTE_LABELS: VoiceNoteLabels = {
  play: "播放",
  pause: "暂停",
  position: "播放进度",
  speedAria: (rate) => `倍速 ${rate}×`,
  transcript: "逐字稿",
  transcriptRegion: "语音逐字稿内容",
};

export function vnClamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function vnFormatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

/** 将 0~1 幅度映射为中心行上下点亮半径（0 -> 1点，1 -> 3点，2 -> 5点，3 -> 7点） */
export function vnPeakReach(peak: number): number {
  if (peak < 0.08) return 0;
  if (peak < 0.35) return 1;
  if (peak < 0.65) return 2;
  return 3;
}

export function vnNormalizePeaks(peaks: readonly number[], cols: number): number[] {
  if (peaks.length === 0) return Array.from({ length: cols }, () => 0.25);
  return Array.from({ length: cols }, (_, index) => {
    const pos = (index / Math.max(1, cols - 1)) * (peaks.length - 1);
    const low = Math.floor(pos);
    const high = Math.min(peaks.length - 1, low + 1);
    const frac = pos - low;
    const raw = (peaks[low] ?? 0) * (1 - frac) + (peaks[high] ?? 0) * frac;
    return vnClamp(raw, 0, 1);
  });
}

/** 无外部 peaks 时，依据词元时间分布确定性生成自然的语流波形幅度 */
export function vnSynthesizePeaks(
  words: readonly VoiceNoteWord[],
  duration: number,
  cols: number,
): number[] {
  const safeDuration = Math.max(0.5, duration);
  return Array.from({ length: cols }, (_, col) => {
    const t = ((col + 0.5) / cols) * safeDuration;
    let energy = 0.06;
    for (let i = 0; i < words.length; i += 1) {
      const w = words[i];
      if (!w) continue;
      const dist = Math.abs(t - (w.at + 0.14));
      if (dist < 0.55) {
        const weight = 0.35 + ((w.word.length * 17 + i * 13) % 7) * 0.09;
        energy = Math.max(energy, weight * (1 - dist / 0.55));
      }
    }
    const ripple = 0.08 * Math.sin(col * 1.7) + 0.05 * Math.cos(col * 0.9);
    return vnClamp(energy + ripple, 0.04, 1);
  });
}

export function vnResolvePeaks(
  peaks: readonly number[] | undefined,
  words: readonly VoiceNoteWord[],
  duration: number,
): number[] {
  if (peaks && peaks.length > 0) return vnNormalizePeaks(peaks, VN_COLS);
  return vnSynthesizePeaks(words, duration, VN_COLS);
}

export function vnNeedsWordSpace(prev: string, next: string): boolean {
  if (prev.endsWith(" ") || next.startsWith(" ")) return false;
  return /[A-Za-z0-9,.;:!?)'"’”]$/.test(prev) || /^[A-Za-z0-9("'‘“]/.test(next);
}
