import type { ComponentDoc } from "./registry.types";

export const CACHE_FLOW_DOC: ComponentDoc = {
  slug: "cache-flow",
  name: "Cache Flow",
  description:
    "语义缓存四列离散像素脉冲流向图：动态展示多渠道请求在缓存命中、未命中模型分流、成功响应与调用异常间的实时速率分布，支持时间窗切换、滚轮数值过渡、流带悬停明细与按来源锁定分析。",
  category: "ai",
  registryName: "cache-flow",
  createdAt: "2026-12-24",
  usage: `import { CacheFlow, type CacheFlowData } from "@/components/ui/cache-flow";

export function Example({ data }: { data: CacheFlowData }) {
  return <CacheFlow data={data} defaultRange="7d" />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 语义缓存脉冲流向（默认）",
      description:
        "默认展示近 7 天 61.9% 命中率与 437 /s 实时请求分布；支持右上角切换 24h / 7d / 30d、悬停流带查看 3 行明细、点击来源 Chip 锁定查看单渠道三项核心指标。",
      file: "cache-flow/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 显式边框风格",
      description: "使用 Classic 显式边框容器与独立统计卡样式，适配高对比度运营监控面板。",
      file: "cache-flow/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 成功、加载、空态与错误",
      description: "通过 status 切换加载骨架、空态提示与携带重试回调的错误视图。",
      file: "cache-flow/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 外部缓存遥测接口与受控筛选",
      description:
        "通过 adapter 映射外部缓存网关接口负载，并受控联动时间窗 range 与来源锁定 selectedSource。",
      file: "cache-flow/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data / adapter",
      type: "CacheFlowData | TSource",
      defaultValue: "—",
      description: "传入组件数据模型，或传入外部接口负载并通过 adapter 映射为 CacheFlowData。",
    },
    {
      name: "sources / models / previousHitRate",
      type: "CacheSource[] / CacheModel[] / number",
      defaultValue: "—",
      description:
        "也可跳过 data 直接传入渠道来源、下游模型与上周期命中率；超过 6 个来源或 4 个模型时自动归并最小项为「其余 N 项」。",
    },
    {
      name: "ranges / range / defaultRange / onRangeChange",
      type: "CacheRange[] / string / (id) => void",
      defaultValue: "—",
      description: "时间窗口单选组配置及受控/非受控状态；每个窗口可附带独立 snapshot。",
    },
    {
      name: "selectedSource / defaultSelectedSource / onSelectedSourceChange",
      type: "string | null / (id) => void",
      defaultValue: "null",
      description:
        "来源筛选 Chip 的锁定状态；锁定后高亮对应全链路并切换底部三张统计卡为该来源独立读数。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "卡片容器、时间窗按钮与底部统计卡的视觉表面风格。",
    },
  ],
  accessibility: [
    "右上角时间窗采用 role='radiogroup' 与 roving tabindex，支持 ArrowLeft、ArrowRight、Home、End 键盘切换。",
    "滚轮数字对读屏器隐藏单字符动画列，并通过 sr-only 输出完整读数；画布脉冲动画结合 IntersectionObserver、页面可见性与 prefers-reduced-motion 自动暂停。",
  ],
};
