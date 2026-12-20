import type { ComponentDoc } from "./registry.types";

export const SPOTLIGHT_SEARCH_DOC: ComponentDoc = {
  slug: "spotlight-search",
  name: "Spotlight Search",
  description:
    "磨砂聚焦搜索弹层。数据由使用者提供并可经 adapter 从自有检索接口转换，支持分类胶囊筛选、最近搜索回填、↑↓ 键盘导航、右侧分栏预览以及加载 / 空 / 错误状态视图。",
  category: "overlays",
  registryName: "spotlight-search",
  usage: `import { SpotlightSearch, type SpotlightSearchData } from "@/components/ui/spotlight-search";

interface SearchResponse {
  hits: { slug: string; title: string; summary: string; group: string }[];
}

const toItems = (res: SearchResponse): SpotlightSearchData =>
  res.hits.map((hit) => ({
    id: hit.slug,
    title: hit.title,
    description: hit.summary,
    category: hit.group,
  }));

export function CommandSearch({ response, isLoading, error, refetch }: {
  response?: SearchResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <SpotlightSearch
      shortcutHint="⌘K"
      data={response}
      adapter={toItems}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onSelect={(item) => navigate(item.id)}
    />
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "basic",
      name: "分类筛选与分栏预览",
      description: "桌面端右侧随当前高亮条目联动展示图标、摘要预览与快捷键键帽。",
      file: "spotlight-search/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动结果区域的加载骨架、空态与带重试的错误态；搜索输入框在各状态下保持可见。",
      file: "spotlight-search/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有搜索接口",
      description:
        "data 直接传入后端检索响应，经 adapter 转换为 SpotlightSearchData，同时演示英文 labels 覆盖。",
      file: "spotlight-search/adapter.tsx",
      directory: false,
    },
    {
      slug: "recent",
      name: "含历史检索与分栏预览",
      description: "展示触发器键帽提示与最近搜索胶囊，支持点选填充与右侧实时摘要预览。",
      file: "spotlight-search/recent.tsx",
      directory: false,
    },
    {
      slug: "media",
      name: "宽幅工作区资源检索",
      description: '采用 size="lg" 宽幅分栏，结合文件图标、元信息与键盘 ↑↓/回车导航。',
      file: "spotlight-search/media.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "SpotlightSearchData | TSource",
      defaultValue: "—",
      description: "可搜索条目列表；缺省或为空数组时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => SpotlightSearchData",
      defaultValue: "—",
      description: "把自有检索接口响应转换为 SpotlightSearchData。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有数据为 success，无数据为 empty。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "空态卡片",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    {
      name: "labels",
      type: "Partial<SpotlightSearchLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖弹层标题、输入框无障碍名称、全部分类、底部提示与状态文案。",
    },
    {
      name: "open",
      type: "boolean",
      defaultValue: "—",
      description: "受控打开状态。",
    },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: "非受控初始打开状态。",
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "弹层打开或关闭时触发。",
    },
    {
      name: "query",
      type: "string",
      defaultValue: "—",
      description: "受控搜索关键词。",
    },
    {
      name: "defaultQuery",
      type: "string",
      defaultValue: '""',
      description: "非受控初始搜索关键词。",
    },
    {
      name: "onQueryChange",
      type: "(query: string) => void",
      defaultValue: "—",
      description: "搜索关键词变更时触发。",
    },
    {
      name: "category",
      type: "string",
      defaultValue: "—",
      description: "受控分类筛选值；空字符串表示全部。",
    },
    {
      name: "defaultCategory",
      type: "string",
      defaultValue: '""',
      description: "非受控初始分类筛选值。",
    },
    {
      name: "onCategoryChange",
      type: "(category: string) => void",
      defaultValue: "—",
      description: "切换分类筛选时触发。",
    },
    {
      name: "triggerLabel",
      type: "ReactNode | null",
      defaultValue: "labels.trigger",
      description: "触发按钮文案；传入 null 隐藏触发按钮。",
    },
    {
      name: "shortcutHint",
      type: "string",
      defaultValue: "—",
      description: "触发按钮右侧展示的快捷键键帽文案。",
    },
    {
      name: "enableGlobalShortcut",
      type: "boolean",
      defaultValue: "false",
      description: "是否注册 Cmd/Ctrl + shortcutKey 全局快捷键。",
    },
    {
      name: "shortcutKey",
      type: "string",
      defaultValue: '"k"',
      description: "全局快捷键触发字母。",
    },
    {
      name: "placeholder",
      type: "string",
      defaultValue: "labels.placeholder",
      description: "搜索输入框占位文案。",
    },
    {
      name: "size",
      type: '"md" | "lg"',
      defaultValue: '"md"',
      description: "搜索弹层宽度预设。",
    },
    {
      name: "showFooter",
      type: "boolean",
      defaultValue: "true",
      description: "是否显示底部键盘导航提示与结果计数栏。",
    },
    {
      name: "recentQueries",
      type: "readonly string[]",
      defaultValue: "[]",
      description: "输入为空时展示的最近搜索关键词胶囊。",
    },
    {
      name: "onSelect",
      type: "(item: SpotlightSearchItem) => void",
      defaultValue: "—",
      description: "选中某条结果时回调该条目数据并关闭弹层。",
    },
  ],
  accessibility: [
    "内置模态焦点陷阱与 Escape 退出，搜索输入框支持上下方向键切换高亮与 Enter 确认。",
    "加载态标记 aria-busy，错误态以 role=alert 播报；结果列表滚动容器支持 Tab 聚焦与焦点环。",
  ],
};
