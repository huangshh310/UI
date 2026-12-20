/**
 * TimePicker 的纯时间逻辑：解析、格式化、步长吸附与约束判定。
 * 内部使用分钟精度的数值表示（秒以 0-59 单独保留），不依赖 Date。
 */
import type { TimePickerLabels } from "./time-picker.types.js";

export interface TimeParts {
  hour: number;
  minute: number;
  second: number;
}

export type TimeGranularity = "minute" | "second";

export const pad2 = (n: number) => String(n).padStart(2, "0");

/** 解析 "HH:mm" / "HH:mm:ss"，非法返回 null */
export const parseTimeValue = (value: string): TimeParts | null => {
  const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(value.trim());
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  const second = match[3] === undefined ? 0 : Number(match[3]);
  if (hour > 23 || minute > 59 || second > 59) return null;
  return { hour, minute, second };
};

/** 按精度序列化：minute 精度丢弃秒 */
export const serializeTime = (parts: TimeParts, granularity: TimeGranularity) =>
  granularity === "second"
    ? `${pad2(parts.hour)}:${pad2(parts.minute)}:${pad2(parts.second)}`
    : `${pad2(parts.hour)}:${pad2(parts.minute)}`;

const toSecondsOfDay = (parts: TimeParts, granularity: TimeGranularity) =>
  parts.hour * 3600 + parts.minute * 60 + (granularity === "second" ? parts.second : 0);

/** 分钟步长吸附：按四舍五入贴到最近的 step 倍数，跨小时/跨日自动进位回绕 */
export const snapTime = (parts: TimeParts, step: number): TimeParts => {
  const totalMinutes = parts.hour * 60 + parts.minute;
  const snapped = Math.round(totalMinutes / step) * step;
  const hour = Math.floor(snapped / 60) % 24;
  return { hour, minute: snapped % 60, second: parts.second };
};

/** 约束判定：min/max 边界与使用方谓词（谓词接收完整序列化串） */
export const isValidTime = (
  parts: TimeParts,
  opts: {
    granularity: TimeGranularity;
    min?: string;
    max?: string;
    isTimeUnavailable?: (time: string) => boolean;
  },
) => {
  const target = toSecondsOfDay(parts, opts.granularity);
  const min = opts.min ? parseTimeValue(opts.min) : null;
  const max = opts.max ? parseTimeValue(opts.max) : null;
  if (min && target < toSecondsOfDay(min, opts.granularity)) return false;
  if (max && target > toSecondsOfDay(max, opts.granularity)) return false;
  if (opts.isTimeUnavailable?.(serializeTime(parts, opts.granularity))) return false;
  return true;
};

/** 触发器展示文本：locale + 制式格式化，如「14:05」「下午2:05」；locale 缺省时使用运行环境语言 */
export const formatTimeDisplay = (
  value: string,
  opts: { locale: string | undefined; hourCycle: 12 | 24; granularity: TimeGranularity },
): string | null => {
  const parts = parseTimeValue(value);
  if (!parts) return null;
  const date = new Date(2000, 0, 1, parts.hour, parts.minute, parts.second);
  const formatter = new Intl.DateTimeFormat(opts.locale, {
    hour: "2-digit",
    minute: "2-digit",
    ...(opts.granularity === "second" ? { second: "2-digit" as const } : {}),
    hourCycle: opts.hourCycle === 12 ? "h12" : "h23",
  });
  return formatter.format(date);
};

/** 12 小时制列显示值（0/12 都显示为 12） */
export const toDisplayHour = (hour24: number, hourCycle: 12 | 24) =>
  hourCycle === 24 ? hour24 : hour24 % 12 === 0 ? 12 : hour24 % 12;

/** 12 小时制列值换算回 24 小时存储值 */
export const toHour24 = (displayHour: number, meridiem: "am" | "pm") => {
  if (meridiem === "am") return displayHour === 12 ? 0 : displayHour;
  return displayHour === 12 ? 12 : displayHour + 12;
};

const stripMeridiem = (input: string): { text: string; meridiem: "am" | "pm" | null } => {
  let meridiem: "am" | "pm" | null = null;
  const text = input
    .replace(/(上午|下午|a\.?m\.?|p\.?m\.?)/gi, (token) => {
      meridiem = /^p|^下午/i.test(token) ? "pm" : "am";
      return "";
    })
    .trim();
  return { text, meridiem };
};

const parseDigitString = (digits: string): { hour: number; minute: number } | null => {
  if (digits.length <= 2) {
    const hour = Number(digits);
    return hour <= 23 ? { hour, minute: 0 } : null;
  }
  if (digits.length <= 4) {
    const hour = Number(digits.slice(0, digits.length - 2));
    const minute = Number(digits.slice(-2));
    return hour <= 23 && minute <= 59 ? { hour, minute } : null;
  }
  return null;
};

const applyMeridiem = (hour: number, meridiem: "am" | "pm" | null) => {
  if (!meridiem) return hour;
  if (hour > 12) return -1;
  if (meridiem === "am") return hour === 12 ? 0 : hour;
  return hour === 12 ? 12 : hour + 12;
};

const parseSegmentedInput = (text: string) => {
  const segs = text.split(":").map((seg) => seg.trim());
  if (segs.length < 2 || segs.length > 3 || segs.some((seg) => !/^\d{1,2}$/.test(seg))) {
    return null;
  }
  const hour = Number(segs[0]);
  const minute = Number(segs[1]);
  const second = segs[2] === undefined ? 0 : Number(segs[2]);
  if (hour > 24 || minute > 59 || second > 59) return null;
  return { hour, minute, second };
};

const parseBareDigits = (text: string) => {
  const digits = text.replace(/\D/g, "");
  if (!digits) return null;
  const parsed = parseDigitString(digits);
  return parsed ? { ...parsed, second: 0 } : null;
};

/**
 * 解析自由键盘输入：支持「930」「14:30」「下午2:30」「2:30 pm」等。
 * 返回 null 表示无法解析；不做 step 吸附与约束判定（由调用方负责）。
 */
export const parseTimeInput = (input: string): TimeParts | null => {
  const { text, meridiem } = stripMeridiem(input);
  if (!text) return null;
  const raw = text.includes(":") ? parseSegmentedInput(text) : parseBareDigits(text);
  if (!raw) return null;
  const hour = applyMeridiem(raw.hour, meridiem);
  return hour >= 0 && hour <= 23 ? { ...raw, hour } : null;
};

/** 滚动列与约束判定共享的解析后配置 */
export interface TimeOptions {
  granularity: TimeGranularity;
  hourCycle: 12 | 24;
  step: number;
  locale: string | undefined;
  /** 已合并默认值的界面文案 */
  labels: TimePickerLabels;
  min?: string;
  max?: string;
  isTimeUnavailable?: (time: string) => boolean;
}

/** 约束校验：null 或越界/禁用时段返回 null */
export const validOrNull = (parts: TimeParts | null, opts: TimeOptions) =>
  parts && isValidTime(parts, opts) ? parts : null;

/** 浮层初始位置：当前值 > min 起始 > 午夜 */
export const resolveInitialParts = (value: string | null, opts: TimeOptions): TimeParts => {
  const parsed = value ? parseTimeValue(value) : null;
  if (parsed) return parsed;
  const fromMin = opts.min ? parseTimeValue(opts.min) : null;
  return fromMin ?? { hour: 0, minute: 0, second: 0 };
};
