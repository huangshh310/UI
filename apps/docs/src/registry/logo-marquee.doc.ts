import type { ComponentDoc } from "./registry.types";

export const LOGO_MARQUEE_DOC: ComponentDoc = {
  slug: "logo-marquee",
  name: "Logo Marquee",
  description:
    "无缝循环品牌墙跑马灯区块：支持单双行反向巡航、悬停与聚焦平滑缓停、拖拽擦洗与惯性滑行、单品悬停升彩高亮及减弱动效静态网格回退。",
  category: "blocks",
  registryName: "logo-marquee",
  createdAt: "2026-12-24",
  usage: `import { LogoMarquee, type MarqueeLogo } from "@/components/ui/logo-marquee";

const logos: MarqueeLogo[] = [
  { name: "Vektor", color: "#2563eb" },
  { name: "Meridian", color: "#5b5ce6" },
  { name: "Solstice", color: "#e04f16" },
  { name: "Helios", color: "#16a34a" },
];

export function Example() {
  return (
    <LogoMarquee
      caption="以下研发与产品团队正在使用"
      logos={logos}
      rows={2}
      speed={36}
      gap={56}
      labels="beside"
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 极简双行反向巡航（默认）",
      description:
        "无边界三段式渐变遮罩与静默灰字标，悬停时轨道平滑缓停且当前品牌升亮为品牌色，支持直接拖拽擦洗与惯性滑行。",
      file: "logo-marquee/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 经典常驻全彩模式",
      description:
        "以 Classic 比例展示全彩品牌标识（grayscale={false}），悬停任一品牌时同排其余标识柔和降暗以突出焦点。",
      file: "logo-marquee/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 成功、加载、空态与错误",
      description: "通过 status 切换加载骨架、空品牌提示与带重试回调的错误视图。",
      file: "logo-marquee/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 外部接口映射与底部标签",
      description:
        "通过 adapter 将外部接口结构映射为 LogoMarqueeData，演示单行反向滚动、安全外链与无图标首字母方块回退。",
      file: "logo-marquee/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "logos",
      type: "readonly MarqueeLogo[]",
      defaultValue: "—",
      description:
        "品牌标识数组，单项支持 name、svg、src、color、scale 与 href；也可通过 data + adapter 提供。",
    },
    {
      name: "data / adapter",
      type: "LogoMarqueeData | TSource",
      defaultValue: "—",
      description: "可选数据源与适配函数，用于接入外部接口数据结构。",
    },
    {
      name: "variant",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉风格：clean 为 24px 轻盈比例与三段式长羽化遮罩，classic 为 28px 经典比例。",
    },
    {
      name: "caption",
      type: "ReactNode",
      defaultValue: "—",
      description: "品牌墙上方居中的引导说明文案。",
    },
    {
      name: "rows",
      type: "1 | 2",
      defaultValue: "1",
      description: "展示行数；设为 2 时按奇偶索引交替拆分为两行并反向巡航。",
    },
    {
      name: "speed",
      type: "number",
      defaultValue: "40",
      description: "匀速滚动线速度（px/s），不同容器宽度下保持一致观感。",
    },
    {
      name: "direction",
      type: '"left" | "right"',
      defaultValue: '"left"',
      description: "首行巡航方向；双行模式下第二行自动反向。",
    },
    {
      name: "gap",
      type: "number",
      defaultValue: "56",
      description: "相邻品牌项间距（px）；窄容器（≤520px）自动按 62% 收缩。",
    },
    {
      name: "pauseOnHover",
      type: "boolean",
      defaultValue: "true",
      description: "悬停或键盘聚焦时是否以指数阻尼平滑缓停，离开后恢复巡航。",
    },
    {
      name: "grayscale",
      type: "boolean",
      defaultValue: "true",
      description: "true 为默认静默灰、悬停单品升彩；false 为常驻全彩、悬停时其余项降透明度。",
    },
    {
      name: "labels",
      type: '"none" | "below" | "beside"',
      defaultValue: '"none"',
      description: "品牌名称显示模式：隐藏、置于图标下方或与图标横向并排。",
    },
    {
      name: "label",
      type: "string",
      defaultValue: '"使用本产品的团队与品牌标识"',
      description: "外层 landmark 区域的无障碍名称（aria-label）。",
    },
    {
      name: "onLogoClick",
      type: "(logo: MarqueeLogo, index: number) => void",
      defaultValue: "—",
      description: "点击品牌项时触发（拖拽松手瞬间自动拦截误触发）。",
    },
  ],
  accessibility: [
    "外层提供语义化 <section aria-label> 区域，仅第一份品牌集合参与辅助技术与键盘遍历，其余无缝循环副本全部标记 aria-hidden 与 inert。",
    "包含链接或点击回调时支持 Tab 聚焦，焦点进入后轨道自动缓停并将目标项微调至可视区中心；纯展示模式下轨道自身可聚焦并支持左右方向键步进移动。",
    "全面响应 prefers-reduced-motion: reduce，自动停止动画与边缘遮罩并降级为静态居中换行网格；所有外链均执行 http/https 协议白名单校验。",
  ],
};
