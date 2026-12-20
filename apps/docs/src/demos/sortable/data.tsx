/**
 * Sortable 示例数据。正式组件不内置任何条目数据，这里的数据只服务于展示站示例。
 */
import type { SortableItem } from "@matt-ui/motion";
import { Cpu, Globe, ShieldCheck } from "lucide-react";

export const RELEASE_CHECKS: SortableItem[] = [
  { id: "lint", title: "静态检查与格式校验", subtitle: "Oxlint + Prettier", badge: "Step 1" },
  { id: "unit", title: "组件行为单元测试", subtitle: "Vitest 公开入口断言", badge: "Step 2" },
  {
    id: "registry",
    title: "生成与验证 Registry",
    subtitle: "CLI 真实拉取与编译安装",
    badge: "Step 3",
  },
  { id: "e2e", title: "双主题 E2E 与 axe 审计", subtitle: "Playwright Chromium", badge: "Step 4" },
];

export const INFERENCE_ROUTERS: SortableItem[] = [
  {
    id: "primary",
    title: "主推理集群（Tokyo）",
    subtitle: "P95 延迟 42ms · 自动扩缩",
    icon: <Cpu className="size-3.5" />,
    badge: "首选",
  },
  {
    id: "fallback",
    title: "灾备边缘节点（Singapore）",
    subtitle: "P95 延迟 68ms · 只读缓存",
    icon: <Globe className="size-3.5" />,
    badge: "备选",
  },
  {
    id: "audit",
    title: "合规审计代理",
    subtitle: "敏感字段脱敏与日志落盘",
    icon: <ShieldCheck className="size-3.5" />,
    badge: "兜底",
  },
];

export const MEDIA_ASSETS: SortableItem[] = [
  { id: "cover", title: "封面主视觉", subtitle: "2400×1260 · PNG", badge: "2.1MB" },
  { id: "hero", title: "首页横幅", subtitle: "1920×640 · WebP", badge: "860KB" },
  { id: "icon", title: "应用图标", subtitle: "1024×1024 · SVG", badge: "12KB" },
  { id: "promo", title: "推广卡片", subtitle: "1200×630 · PNG", badge: "1.4MB" },
  { id: "empty", title: "空状态插画", subtitle: "800×600 · SVG", badge: "96KB" },
  { id: "avatar", title: "默认头像组", subtitle: "512×512 · WebP", badge: "220KB" },
];

export const PIPELINE_TASKS: SortableItem[] = [
  { id: "sync", title: "同步远端组件清单", subtitle: "拉取 registry 索引", badge: "01" },
  { id: "diff", title: "本地版本差异比对", subtitle: "逐组件哈希校验", badge: "02" },
  { id: "pack", title: "打包增量产物", subtitle: "单文件扁平化输出", badge: "03" },
  { id: "publish", title: "发布到内网通道", subtitle: "灰度 10% 流量", badge: "04" },
];

export const ROADMAP_ITEMS: SortableItem[] = [
  { id: "p1", title: "悬浮圆角 Sheet 升级", subtitle: "支持四周留白与四方向弹出", badge: "P0" },
  {
    id: "p2",
    title: "12 套可复用页面区块",
    subtitle: "团队、账单、动态流与 AI 工作台",
    badge: "P0",
  },
  {
    id: "p3",
    title: "多场景示例与宽度预览",
    subtitle: "桌面 / 平板 / 移动端实时验证",
    badge: "P1",
  },
];

export interface LaneCard {
  id: string;
  title: string;
  badge?: string;
}

export interface Lane {
  id: string;
  title: string;
  cards: LaneCard[];
}

export const INITIAL_LANES: Lane[] = [
  {
    id: "todo",
    title: "待排期",
    cards: [
      { id: "t1", title: "令牌覆盖率巡检", badge: "P1" },
      { id: "t2", title: "暗色主题对比度回归", badge: "P0" },
    ],
  },
  {
    id: "doing",
    title: "进行中",
    cards: [
      { id: "d1", title: "网格排序拖拽落点", badge: "P0" },
      { id: "d2", title: "键盘换位跨行步进", badge: "P1" },
    ],
  },
  {
    id: "done",
    title: "已完成",
    cards: [{ id: "f1", title: "弹簧落位动效调优", badge: "P2" }],
  },
];

/** 任务服务的原始响应结构：字段命名由后端决定，经 adapter 转换为 SortableItem[] */
export interface BacklogResponse {
  sprint: string;
  tickets: { ticket_id: string; summary: string; assignee: string | null; points: number }[];
}

export const BACKLOG_RESPONSE: BacklogResponse = {
  sprint: "Sprint 42",
  tickets: [
    { ticket_id: "ENG-311", summary: "Stream tool calls in chat", assignee: "Mia", points: 5 },
    { ticket_id: "ENG-318", summary: "Retry failed embeddings", assignee: null, points: 3 },
    { ticket_id: "ENG-324", summary: "Audit log export", assignee: "Leo", points: 8 },
  ],
};

export const toSortableItems = (res: BacklogResponse): SortableItem[] =>
  res.tickets.map((ticket) => ({
    id: ticket.ticket_id,
    title: ticket.summary,
    subtitle: ticket.assignee ? `Assigned to ${ticket.assignee}` : "Unassigned",
    badge: `${ticket.points} pt`,
  }));
