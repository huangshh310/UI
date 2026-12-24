import type { ComponentDoc } from "./registry.types";

export const AGENT_GALLERY_DOC: ComponentDoc = {
  slug: "agent-gallery",
  name: "Agent Gallery",
  description:
    "横向手风琴渐变画廊区块：收起侧条竖排标签与中央展开产品工作台模拟屏无缝联动，内置 4 列 KPI Sparkline、规则护栏与文档上下文视图，支持点击侧条、循环箭头与方向键切换。",
  category: "blocks",
  registryName: "agent-gallery",
  createdAt: "2026-12-24",
  usage: `import { AgentGallery, type AgentGalleryData } from "@/components/ui/agent-gallery";

export function Example({ data }: { data: AgentGalleryData }) {
  return <AgentGallery data={data} />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 横向手风琴渐变画廊（默认）",
      description:
        "默认居中展开第 4 个智能体工作台模拟屏，左右对称露出降饱和渐变收起侧条，支持点击侧条、底栏循环箭头与方向键切换。",
      file: "agent-gallery/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 显式边框表面",
      description: "使用 Classic 显式边框卡片容器包裹画廊与导航控件，适配控制台与内容区块。",
      file: "agent-gallery/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 正常、加载、空列表与错误重试",
      description: "通过 status 切换加载骨架、空列表占位以及支持重试回调的错误提示视图。",
      file: "agent-gallery/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 外部数据映射与受控索引联动",
      description:
        "通过 adapter 适配外部接口负载，并借助 activeIndex 与 onIndexChange 与外部按钮栏保持双向同步。",
      file: "agent-gallery/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data / adapter",
      type: "AgentGalleryData | TSource",
      defaultValue: "—",
      description: "画廊标题、副标题与智能体列表数据源，支持通过 adapter 映射任意外部接口结构。",
    },
    {
      name: "items",
      type: "readonly GalleryItem[]",
      defaultValue: "—",
      description: "直接传入智能体条目列表，优先级高于 data.items。",
    },
    {
      name: "activeIndex / defaultIndex",
      type: "number",
      defaultValue: "Math.floor(items.length / 2)",
      description: "受控或默认居中展开的智能体索引，超出边界时自动首尾循环取模。",
    },
    {
      name: "onIndexChange",
      type: "(index: number, item: GalleryItem) => void",
      defaultValue: "—",
      description: "点击收起侧条、循环箭头或按下方向键切换智能体时触发。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "切换通透留白（clean）或显式边框容器（classic）表面风格。",
    },
  ],
  accessibility: [
    "根容器 <section> 通过 useId() 绑定唯一地标名称，多实例同页展示不产生重复地标。",
    "每张收起侧条为完整可点击 <button> 并附带明确 aria-label，画廊支持键盘焦点与 ArrowLeft / ArrowRight 循环切换。",
    '展开面板内的产品工作台模拟屏标记 aria-hidden="true" 避免读屏冗余噪音，全部滑入与折线绘制动效遵循 prefers-reduced-motion。',
  ],
};
