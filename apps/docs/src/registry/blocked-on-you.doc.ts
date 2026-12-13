import { BlockedOnYouBasic } from "@/demos/blocked-on-you/basic";
import { BlockedOnYouHistory } from "@/demos/blocked-on-you/history";
import type { ComponentDoc } from "./registry.types";

export const BLOCKED_ON_YOU_DOC: ComponentDoc = {
  slug: "blocked-on-you",
  name: "BlockedOnYou",
  category: "ai",
  registryName: "blocked-on-you",
  createdAt: "2026-12-13",
  dependencies: ["@base-ui/react", "clsx", "tailwind-merge", "lucide-react"],
  description: "按智能体展示工作与等待时间。点击粉色斜纹段查看请求、批准待办或回顾答复时间。",
  usage: `"use client";

import { useState } from "react";
import { BlockedOnYou, type BlockedSpan } from "@/components/ui/blocked-on-you";

const agents = [{ id: "release", name: "发布助手" }];

export function Demo() {
  const [spans, setSpans] = useState<BlockedSpan[]>(() => [
    { id: "deploy", agent: "release", kind: "wait", title: "确认上线", start: Date.now() - 600000 },
  ]);
  return <BlockedOnYou agents={agents} spans={spans} onResolve={(request) => {
    const end = Date.now();
    setSpans(items => items.map(item => item.id === request.id ? { ...item, end } : item));
  }} />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "等待审批",
      description: "每秒回放一分钟。批准后立即开始后续工作；未处理的请求按示例预设的时间答复。",
      file: "blocked-on-you/basic.tsx",
      Demo: BlockedOnYouBasic,
    },
    {
      slug: "history",
      name: "固定时间窗口",
      description: "回顾一小时内的两次审批，点击斜纹段查看已答复的请求。",
      file: "blocked-on-you/history.tsx",
      Demo: BlockedOnYouHistory,
      directory: false,
    },
  ],
  api: [
    {
      name: "agents",
      type: "readonly BlockedAgent[]",
      defaultValue: "必填",
      description: "按行传入 id、name 和可选的 color。",
    },
    {
      name: "spans",
      type: "readonly BlockedSpan[]",
      defaultValue: "必填",
      description:
        "每段提供稳定的 id、agent、kind（work 或 wait）、title、start，可选 end 和问题全文 ask。时间支持 Date 或毫秒时间戳。",
    },
    {
      name: "onResolve",
      type: "(span: BlockedSpan) => void",
      defaultValue: "无",
      description: "点击批准时返回原请求。调用方更新 end 后结束等待。省略时只读。",
    },
    {
      name: "now",
      type: "number | Date",
      defaultValue: "系统时间",
      description: "控制当前时间。忽略未来起点，未来终点按当前时间截断。",
    },
    {
      name: "from",
      type: "number | Date",
      defaultValue: "最早有效起点",
      description: "时间轴起点。累计等待仅计算窗口内的时长。",
    },
    {
      name: "to",
      type: "number | Date",
      defaultValue: "当前时间后留白",
      description: "时间轴终点。详情保留实际发起和答复时间。",
    },
    {
      name: "formatTime",
      type: "(time: number) => string",
      defaultValue: "24 小时制",
      description: "格式化刻度与详情中的时间。",
    },
    { name: "title", type: "string", defaultValue: "等待你确认", description: "时间轴标题。" },
    { name: "className", type: "string", defaultValue: "无", description: "根元素样式。" },
  ],
  accessibility: [
    "Tab 依次聚焦等待段，Enter 或空格打开详情，Escape 关闭并返回原等待段。",
    "等待段包含斜纹和文字描述，待处理数量由读屏软件播报。",
    "减少动态效果时关闭扫光、斜纹移动和入场动画。",
  ],
};
