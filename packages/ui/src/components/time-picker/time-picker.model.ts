/**
 * TimePicker 的默认文案。
 */
import type { TimePickerLabels } from "./time-picker.types.js";

export const DEFAULT_TIME_PICKER_LABELS: TimePickerLabels = {
  placeholder: "选择时间",
  now: "现在",
  done: "完成",
  clear: "清空时间",
  invalidFormat: "无法识别的时间格式",
  outOfRange: "该时间不在可选范围内",
  hour: "小时",
  minute: "分钟",
  second: "秒",
  meridiem: "上午或下午",
  am: "上午",
  pm: "下午",
};
