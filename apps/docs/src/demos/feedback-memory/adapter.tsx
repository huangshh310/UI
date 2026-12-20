"use client";

import { FeedbackMemory } from "@matt-ui/ui";
import { useState } from "react";
import { MEMORY_API_RESPONSE, toFeedbackMemory, type MemoryApiResponse } from "./data";

/** 中文文案：只覆盖需要本地化的部分，其余沿用默认 */
const ZH_LABELS = {
  title: "反馈记忆",
  feedbackHeading: "你的反馈",
  learnedHeading: (name: string | undefined) => `${name ?? "智能体"} 学到的规则`,
  learningHeading: (name: string | undefined) => `${name ?? "智能体"} 正在学习`,
  newCount: (count: number) => `${count} 条新规则`,
  becameRule: (rule: string) => `促成规则：${rule}`,
  stillLearning: "仍在学习",
  notKept: "未采纳",
  corrections: (count: number) => `${count} 条反馈`,
  newRule: "待审核",
  keep: "保留",
  forget: "忘记",
  used: (count: number) => `已使用 ${count} 次`,
  notUsed: "尚未使用",
  summaryKept: (count: number) => `已保留 ${count} 条规则`,
  summaryLearning: (count: number) => `正在从 ${count} 条反馈学习`,
  summaryPending: (count: number) => `${count} 条待审核`,
};

export default function FeedbackMemoryAdapterDemo() {
  const [response, setResponse] = useState<MemoryApiResponse>(MEMORY_API_RESPONSE);
  const decide = (id: string, approved: boolean) =>
    setResponse((previous) => ({
      ...previous,
      lessons: approved
        ? previous.lessons.map((row) => (row.uuid === id ? { ...row, approved: true } : row))
        : previous.lessons.filter((row) => row.uuid !== id),
    }));

  return (
    <FeedbackMemory
      agent={{ id: "support-bot", name: "客服助手" }}
      data={response}
      adapter={toFeedbackMemory}
      labels={ZH_LABELS}
      onKeep={(id) => decide(id, true)}
      onForget={(id) => decide(id, false)}
    />
  );
}
