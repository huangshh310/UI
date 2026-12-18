"use client";

import { InlineDiff } from "@matt-ui/ui";

const original =
  "大家好，我们非常高兴地宣布，新版数据看板现已正式开放给所有团队使用。与之前的版本相比，报表加载速度有了明显提升。现在，你只需要单击一次就可以将任意报表导出为 CSV 文件。欢迎告诉我们你的使用体验！";
const suggested =
  "大家好，新版数据看板现已面向所有团队开放。与之前的版本相比，报表加载速度提升了一倍。现在，你可以一键将任意报表导出为 CSV 文件。欢迎告诉我们你的使用体验！";

export const InlineDiffBasic = () => (
  <InlineDiff
    className="max-w-[520px]"
    label="AI 改写建议 · 精简发布通知"
    original={original}
    suggested={suggested}
  />
);
