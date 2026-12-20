/**
 * InlineDiff 示例数据。组件不内置任何文本，这里的原文与改写只服务于展示站示例。
 */
import type { DiffSegment } from "@matt-ui/ui";

export const RELEASE_ORIGINAL =
  "大家好，我们非常高兴地宣布，新版数据看板现已正式开放给所有团队使用。与之前的版本相比，报表加载速度有了明显提升。现在，你只需要单击一次就可以将任意报表导出为 CSV 文件。欢迎告诉我们你的使用体验！";

export const RELEASE_SUGGESTED =
  "大家好，新版数据看板现已面向所有团队开放。与之前的版本相比，报表加载速度提升了一倍。现在，你可以一键将任意报表导出为 CSV 文件。欢迎告诉我们你的使用体验！";

export const MAINTENANCE_CHANGES: DiffSegment[] = [
  { type: "equal", text: "本周五，" },
  { type: "change", remove: "我们计划对", insert: "" },
  { type: "equal", text: "数据服务" },
  { type: "change", remove: "进行维护", insert: "将暂停十分钟" },
  { type: "equal", text: "。请在维护前保存报表" },
  { type: "change", remove: "", insert: "，以免丢失未提交的修改" },
  { type: "equal", text: "。" },
];

export const MEETING_ORIGINAL = "会议改在周四下午举行，地点在二楼。";
export const MEETING_SUGGESTED = "会议改在周五上午举行，地点在三楼。";
