import type { MemoryPanelItem } from "@matt-ui/ui";

export const BASIC_MEMORIES: MemoryPanelItem[] = [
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

export const CONTROLLED_MEMORIES: MemoryPanelItem[] = [
  { id: "summary", text: "周报以本周成果开头", category: "写作", source: "来自对话" },
  {
    id: "notes",
    text: "会议结束后整理待办事项",
    category: "协作",
    source: "手动添加",
    paused: true,
  },
];

export const FIXED_CATEGORIES = ["工作安排", "饮食习惯", "出行计划", "语言学习", "阅读清单"];

export const CATEGORY_MEMORIES: MemoryPanelItem[] = [
  { id: "train", text: "短途出行优先选择高铁", category: "出行计划", source: "手动添加" },
  { id: "review", text: "周一上午安排项目评审", category: "工作安排", source: "来自日历" },
];

export interface RawMemoryRecord {
  uid: string;
  bucket: string;
  body: string;
  origin?: string;
  createdAt?: string;
  muted?: boolean;
}

export const RAW_MEMORY_RECORDS: RawMemoryRecord[] = [
  {
    uid: "m-1",
    bucket: "Preferences",
    body: "Prefer TypeScript examples over JavaScript",
    origin: "From chat",
    createdAt: "Oct 12",
  },
  {
    uid: "m-2",
    bucket: "Workflow",
    body: "Send release notes every Friday afternoon",
    origin: "Manual",
    createdAt: "Oct 9",
  },
  {
    uid: "m-3",
    bucket: "Workflow",
    body: "Skip automatic meeting summaries on holidays",
    origin: "From calendar",
    muted: true,
  },
];

export const toMemoryItems = (records: readonly RawMemoryRecord[]): MemoryPanelItem[] =>
  records.map((record) => ({
    id: record.uid,
    category: record.bucket,
    text: record.body,
    source: record.origin,
    date: record.createdAt,
    paused: record.muted,
  }));
