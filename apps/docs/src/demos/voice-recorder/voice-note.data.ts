/**
 * VoiceNote 示例独立业务数据：退款语音回复逐词时间戳（总时长 17 秒）。
 */
import type { VoiceNoteWord } from "@matt-ui/ui";

export const REFUND_VOICE_DURATION = 17;

export const REFUND_VOICE_WORDS: readonly VoiceNoteWord[] = [
  { word: "订单", at: 0.2 },
  { word: "4821", at: 0.7 },
  { word: "的退款", at: 1.3 },
  { word: "已于今天上午", at: 2.0 },
  { word: "发出，", at: 2.9 },
  { word: "正原路", at: 3.5 },
  { word: "退回您尾号", at: 4.3 },
  { word: "4021", at: 5.2 },
  { word: "的", at: 5.8 },
  { word: "Visa", at: 6.1 },
  { word: "银行卡，", at: 6.8 },
  { word: "通常会在", at: 7.7 },
  { word: "三至五个", at: 8.5 },
  { word: "工作日内", at: 9.4 },
  { word: "到账。", at: 10.3 },
  { word: "我也同步", at: 11.4 },
  { word: "向承运商", at: 12.3 },
  { word: "提交了异常标记：", at: 13.3 },
  { word: "这已经是本月", at: 14.5 },
  { word: "第三次出现", at: 15.5 },
  { word: "包裹破损。", at: 16.3 },
];
