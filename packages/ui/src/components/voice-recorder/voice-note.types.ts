/**
 * VoiceNote 语音笔记播放器与逐词同步逐字稿的公开类型定义。
 */
import type { ComponentProps, Ref } from "react";

/** 带出现时间戳的单个逐字稿词元 */
export interface VoiceNoteWord {
  word: string;
  /** 该词被说出时的时间（秒） */
  at: number;
}

/** 语音笔记统一数据结构 */
export interface VoiceNoteData {
  words: readonly VoiceNoteWord[];
  duration: number;
  src?: string;
  peaks?: readonly number[];
}

/** 命令式播放控制句柄 */
export interface VoiceNoteHandle {
  play: () => void;
  pause: () => void;
  seek: (seconds: number) => void;
  speed: (rate: number) => void;
  transcript: (open: boolean) => void;
}

/** 组件内部可见文案（支持国际化覆盖） */
export interface VoiceNoteLabels {
  play: string;
  pause: string;
  position: string;
  speedAria: (rate: number) => string;
  transcript: string;
  transcriptRegion: string;
}

export interface VoiceNoteProps extends Omit<
  ComponentProps<"div">,
  "children" | "onRateChange" | "onEnded"
> {
  /** 逐词时间戳列表（也可经 data.words 传入） */
  words?: readonly VoiceNoteWord[];
  /** 音频总时长（秒，也可经 data.duration 传入） */
  duration?: number;
  /** 可选音频地址；省略时由内部时钟驱动演示播放 */
  src?: string;
  /** 可选 0~1 幅度数组；省略时按 words 时间分布自动推导 */
  peaks?: readonly number[];
  /** 统一数据对象传入方式（便于接入外部接口或 adapter） */
  data?: VoiceNoteData;
  /** 倍速循环档位，默认 [1, 1.5, 2] */
  rates?: readonly number[];
  /** 初始是否展开逐字稿，默认 true */
  defaultTranscript?: boolean;
  /** 受控逐字稿展开态 */
  transcriptOpen?: boolean;
  onTranscriptOpenChange?: (open: boolean) => void;
  /** 受控当前播放时间（秒） */
  currentTime?: number;
  defaultTime?: number;
  onTimeChange?: (seconds: number) => void;
  /** 受控播放状态 */
  playing?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  /** 受控播放倍速 */
  rate?: number;
  defaultRate?: number;
  onRateChange?: (rate: number) => void;
  /** 播放到末尾时触发 */
  onEnded?: () => void;
  /** 命令式句柄 */
  handleRef?: Ref<VoiceNoteHandle | null>;
  disabled?: boolean;
  labels?: Partial<VoiceNoteLabels>;
}
