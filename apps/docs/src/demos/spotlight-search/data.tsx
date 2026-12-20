import type { SpotlightSearchData } from "@matt-ui/motion";
import {
  FileCode2,
  FileImage,
  FileText,
  FolderTree,
  Layers,
  PanelRight,
  Receipt,
  Sparkles,
  Table2,
  Terminal,
} from "lucide-react";

export const BASIC_SPOTLIGHT_ITEMS: SpotlightSearchData = [
  {
    id: "data-table",
    title: "DataTable 数据表格",
    description: "排序、搜索与分页表格",
    category: "表单",
    shortcut: "T",
    meta: "@matt-ui/ui",
    icon: <Table2 className="size-3.5" />,
    preview: "声明式数据表格，内置列排序、实时搜索、分页与行勾选状态。",
  },
  {
    id: "settle-modal",
    title: "SettleModal 模态框",
    description: "居中阻尼落位弹窗",
    category: "浮层",
    shortcut: "M",
    meta: "@matt-ui/ui",
    icon: <Layers className="size-3.5" />,
    preview: "居中磨砂模态框，支持焦点陷阱、滚动锁定与关闭后焦点恢复。",
  },
  {
    id: "prompt-input",
    title: "PromptInput 对话输入器",
    description: "支持附件、模型与流式停止",
    category: "AI",
    shortcut: "P",
    meta: "@matt-ui/ui",
    icon: <Sparkles className="size-3.5" />,
    preview: "处理中文输入法组合态，避免回车误发送，适配现代 AI 对话界面。",
  },
];

export const RECENT_SPOTLIGHT_ITEMS: SpotlightSearchData = [
  {
    id: "sheet",
    title: "Sheet 悬浮抽屉",
    description: "四周圆角与留白间距",
    category: "浮层",
    shortcut: "S",
    meta: "Modal Overlay",
    icon: <PanelRight className="size-3.5" />,
    preview: "支持 right/left/top/bottom 四方向与 inset 切换。",
  },
  {
    id: "pricing",
    title: "Pricing Block",
    description: "按月/按年切换三档定价",
    category: "区块",
    shortcut: "B",
    meta: "Blocks",
    icon: <Receipt className="size-3.5" />,
    preview: "组合 StretchSwitch 与 NumberFlow 平滑滚轮定价。",
  },
  {
    id: "tree",
    title: "Tree 文件树",
    description: "键盘方向键展开折叠",
    category: "导航",
    shortcut: "F",
    meta: "WAI-ARIA Tree",
    icon: <FolderTree className="size-3.5" />,
    preview: "提供完整无障碍树语义。",
  },
];

export const MEDIA_SPOTLIGHT_ITEMS: SpotlightSearchData = [
  {
    id: "tokens",
    title: "light.css",
    description: "浅色主题语义色板与对比度规范",
    category: "样式",
    shortcut: "1",
    meta: "2.4 KB · 刚刚更新",
    icon: <FileCode2 className="size-3.5" />,
    preview:
      "定义冷灰画布 #f2f3f7、纯白卡片 #ffffff 与鸢尾紫主色 #7a5ee4，全部配对通过 WCAG AA 校验。",
  },
  {
    id: "hero",
    title: "hero-spotlight.png",
    description: "官网首屏磨砂视觉素材（2x）",
    category: "设计稿",
    shortcut: "2",
    meta: "1.8 MB · 2880×1620",
    icon: <FileImage className="size-3.5" />,
    preview: "包含浅色与深色双版本视网膜高清预览图，已压缩为 WebP 与 PNG 两种格式。",
  },
  {
    id: "adr",
    title: "ADR-001-interaction-engine.md",
    description: "无样式交互底座与可访问性验证选型记录",
    category: "文档",
    shortcut: "3",
    meta: "4.1 KB · 已归档",
    icon: <FileText className="size-3.5" />,
    preview: "明确每个组件仅使用单一交互底座的架构边界与上游偏差监控策略。",
  },
  {
    id: "cli",
    title: "generate-registry.mjs",
    description: "组件 Registry 单文件自动生成脚本",
    category: "脚本",
    shortcut: "4",
    meta: "Node 22 · ESM",
    icon: <Terminal className="size-3.5" />,
    preview: "扫描 packages/ui 与 packages/motion 中的组件元数据并生成单文件分发制品。",
  },
];

export interface SearchApiResponse {
  hits: {
    slug: string;
    heading: string;
    excerpt: string;
    section: string;
    hotkey?: string;
    updatedAt: string;
  }[];
}

export const SEARCH_API_RESPONSE: SearchApiResponse = {
  hits: [
    {
      slug: "auth-tokens",
      heading: "API Key Rotation",
      excerpt: "Create scoped tokens and expire compromised credentials without downtime.",
      section: "Security",
      hotkey: "K",
      updatedAt: "docs/security · 2m ago",
    },
    {
      slug: "webhook-retries",
      heading: "Webhook Delivery & Retries",
      excerpt: "Inspect signed webhook payloads and replay failed deliveries.",
      section: "Guides",
      hotkey: "W",
      updatedAt: "docs/webhooks · 1h ago",
    },
    {
      slug: "rate-limits",
      heading: "Rate Limit Headers",
      excerpt: "Read X-RateLimit-Remaining headers and configure exponential backoff.",
      section: "Reference",
      hotkey: "R",
      updatedAt: "api/limits · 1d ago",
    },
  ],
};

export const toSpotlightData = (res: SearchApiResponse): SpotlightSearchData =>
  res.hits.map((hit) => ({
    id: hit.slug,
    title: hit.heading,
    description: hit.excerpt,
    category: hit.section,
    shortcut: hit.hotkey,
    meta: hit.updatedAt,
    preview: hit.excerpt,
  }));
