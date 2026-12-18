"use client";

import { MemoryPanel, type MemoryPanelItem } from "@matt-ui/ui";

const memories: MemoryPanelItem[] = [
  {
    id: "language",
    category: "个人偏好",
    text: "示例代码优先使用 TypeScript，而非 JavaScript",
    source: "来自对话",
    date: "10 月 12 日",
  },
  {
    id: "concise",
    category: "个人偏好",
    text: "先给简短结论，需要时再展开说明",
    source: "手动添加",
    date: "10 月 2 日",
  },
  {
    id: "spacing",
    category: "个人偏好",
    text: "设计稿使用 4 像素间距网格",
    source: "来自设计稿",
    date: "10 月 7 日",
  },
  {
    id: "role",
    category: "工作",
    text: "在一家小型工作室负责产品设计和前端开发",
    source: "来自对话",
    date: "9 月 28 日",
  },
  {
    id: "stack",
    category: "工作",
    text: "使用 React、Vite 和 Tailwind 构建前端应用",
    source: "来自对话",
    date: "10 月 3 日",
  },
  {
    id: "weekly",
    category: "工作",
    text: "每周五给客户发送版本说明",
    source: "来自对话",
    date: "10 月 9 日",
  },
  {
    id: "onboarding",
    category: "项目",
    text: "新版注册流程计划于 10 月 24 日交付",
    source: "来自对话",
    date: "10 月 11 日",
  },
  {
    id: "tokens",
    category: "项目",
    text: "设计和代码共用一份 tokens.json 文件",
    source: "来自对话",
    date: "10 月 5 日",
  },
];

export const MemoryPanelBasic = () => <MemoryPanel memories={memories} maxHeight={300} />;
