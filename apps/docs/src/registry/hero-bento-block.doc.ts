import type { ComponentDoc } from "./registry.types";

export const HERO_BENTO_BLOCK_DOC: ComponentDoc = {
  slug: "hero-bento-block",
  name: "Hero Bento Block",
  description:
    "落地页首屏与 Bento 特性网格区块。首屏文案经内容槽传入，特性卡与背书成员由使用者经 data（可配合 adapter）提供；特性区支持加载 / 空 / 错误状态，主次操作只在提供回调时渲染，支持左对齐/居中对齐与品牌蓝聚光变体。",
  category: "blocks",
  registryName: "hero-bento-block",
  createdAt: "2026-11-22",
  usage: `import { HeroBentoBlock, type HeroBentoData } from "@/components/ui/hero-bento-block";

// CMS 返回的原始结构，字段命名由你的后端决定
interface LandingResponse {
  highlights: { slug: string; heading: string; body: string; stat?: string }[];
}

const toHeroBento = (res: LandingResponse): HeroBentoData => ({
  features: res.highlights.map((item) => ({
    id: item.slug,
    title: item.heading,
    description: item.body,
    metric: item.stat ? { value: item.stat } : undefined,
  })),
});

export function Landing({ response, isLoading, error, refetch }: {
  response?: LandingResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <HeroBentoBlock
      headingAs="h1"
      announcement="新版本上线"
      headline="让创意从灵感到落地"
      subheadline="为产品团队打造的极简协作空间。"
      data={response}
      adapter={toHeroBento}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      labels={{ primaryAction: "免费开始" }}
      onPrimaryClick={() => router.push("/signup")}
      onSecondaryClick={() => router.push("/docs")}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "产品首屏与指针高光 Bento 特性网格",
      description:
        "首屏文案经内容槽传入，特性卡与背书头像来自同目录 data 文件；主次按钮只触发回调。",
      file: "hero-bento-block/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动特性网格的加载骨架、空态与带重试的错误态；首屏标题区保持可见。",
      file: "hero-bento-block/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入 CMS 内容结构",
      description:
        "data 直接传入 CMS 原始响应，adapter 转换为 HeroBentoData；未提供操作回调时不渲染按钮。",
      file: "hero-bento-block/adapter.tsx",
      directory: false,
    },
    {
      slug: "centered",
      name: "居中聚焦营销首屏与品牌蓝高光",
      description: '组合 align="center" 与 variant="spotlight"，并以 labels 覆盖主次按钮文字。',
      file: "hero-bento-block/centered.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "HeroBentoData | TSource",
      defaultValue: "—",
      description: "特性卡 features 与可选背书成员 members；无特性时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => HeroBentoData",
      defaultValue: "—",
      description: "把自有接口数据转换为 HeroBentoData；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "特性区数据状态；省略时有特性为 success，否则为 empty。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息。",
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
      type: "Partial<HeroBentoBlockLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖主次按钮文字与状态文案。",
    },
    {
      name: "headline",
      type: "ReactNode",
      defaultValue: "必填",
      description: "首屏主标题，同时作为区块的可访问名称。",
    },
    {
      name: "headingAs",
      type: '"h1" | "h2" | "h3"',
      defaultValue: '"h2"',
      description: "主标题的标题层级。",
    },
    {
      name: "announcement",
      type: "ReactNode",
      defaultValue: "—",
      description: "顶部公告徽章；省略时不渲染。",
    },
    {
      name: "subheadline",
      type: "ReactNode",
      defaultValue: "—",
      description: "首屏价值描述。",
    },
    {
      name: "socialProof",
      type: "ReactNode",
      defaultValue: "—",
      description: "背书头像旁的文案。",
    },
    {
      name: "variant",
      type: '"default" | "spotlight" | "minimal"',
      defaultValue: '"default"',
      description: "容器与 Bento 卡片的视觉聚光风格。",
    },
    {
      name: "align",
      type: '"start" | "center"',
      defaultValue: '"start"',
      description: "首屏标题与操作区的对齐方式。",
    },
    {
      name: "compact",
      type: "boolean",
      defaultValue: "false",
      description: "紧凑密度模式。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onPrimaryClick",
      type: "() => void",
      defaultValue: "—",
      description: "主按钮点击回调；未提供时不渲染主按钮。",
    },
    {
      name: "onSecondaryClick",
      type: "() => void",
      defaultValue: "—",
      description: "次按钮点击回调；未提供时不渲染次按钮。",
    },
  ],
  accessibility: [
    "根节点为 section，以主标题作为可访问名称；特性区加载态标记 aria-busy，错误态以 role=alert 播报。",
    "特性卡标题采用语义段落排版，不与宿主页面主标题层级冲突；headingAs 控制首屏标题层级。",
    "特性卡图标与顶部氛围渐变层均声明 aria-hidden，按钮与进度条保持完整键盘与读屏语义。",
  ],
};
