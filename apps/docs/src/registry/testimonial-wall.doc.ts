import type { ComponentDoc } from "./registry.types";

export const TESTIMONIAL_WALL_DOC: ComponentDoc = {
  slug: "testimonial-wall",
  name: "Testimonial Wall",
  description:
    "多列垂直反向巡航客户评价墙区块：支持交替方向与错峰相位滚动、单列悬停缓停、鼠标拖拽擦洗与惯性滑行、星级评分、认证徽章、Clean/Classic 双风格及减弱动效静态回退。",
  category: "blocks",
  registryName: "testimonial-wall",
  createdAt: "2026-12-24",
  usage: `import { TestimonialWall, type TestimonialItem } from "@/components/ui/testimonial-wall";

const items: TestimonialItem[] = [
  {
    quote: "从设计规范落地到多端上线只用了两周，键盘导航和焦点管理全部开箱即用。",
    name: "林澈",
    role: "产品设计负责人",
    company: "北辰云",
    rating: 5,
    verified: true,
  },
];

export function Example() {
  return (
    <TestimonialWall
      eyebrow="客户评价"
      title="深受产品与研发团队信赖"
      items={items}
      columns={3}
      speed={26}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 极简三列反向巡航（默认）",
      description:
        "3 列交替方向与错峰初相位垂直滚动，顶部与底部采用三段式长羽化渐变遮罩；悬停单列时该列平滑缓停且聚焦卡片轻微抬升、同墙其余卡片柔和降暗，支持鼠标直接拖拽擦洗。",
      file: "testimonial-wall/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 经典层次风格",
      description:
        "更大的卡片内边距、36px 头像、明显投影与 96px 线性渐变遮罩，适合品牌营销落地页展示。",
      file: "testimonial-wall/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 成功、加载、空态与错误",
      description: "通过 status 切换加载骨架、空评价提示与带重试回调的错误视图。",
      file: "testimonial-wall/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 外部接口映射与双列布局",
      description:
        "通过 adapter 将外部接口结构映射为 TestimonialWallData，演示 2 列自适应布局与首字母头像回退。",
      file: "testimonial-wall/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "items",
      type: "readonly TestimonialItem[]",
      defaultValue: "—",
      description:
        "评价条目数组，单项支持 quote、name、role、company、avatar、rating 与 verified；也可通过 data + adapter 提供。",
    },
    {
      name: "data / adapter",
      type: "TestimonialWallData | TSource",
      defaultValue: "—",
      description: "可选数据源与适配函数，用于接入外部接口数据结构。",
    },
    {
      name: "variant",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description:
        "视觉风格：clean 为轻盈比例与 120px 三段式羽化遮罩，classic 为宽松内边距、36px 头像与 96px 线性遮罩。",
    },
    {
      name: "eyebrow",
      type: "ReactNode",
      defaultValue: "—",
      description: "区块主标题上方的小眉标文案。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: "—",
      description: "区块主标题。",
    },
    {
      name: "columns",
      type: "1 | 2 | 3",
      defaultValue: "3",
      description: "宽屏下的最大列数；窄容器下自动响应收缩为 2 列（<740px）或 1 列（<480px）。",
    },
    {
      name: "speed",
      type: "number",
      defaultValue: "28",
      description: "基准垂直滚动线速度（px/s），各列自动按 ±15% 错速与错峰相位运行。",
    },
    {
      name: "height",
      type: "number",
      defaultValue: "580",
      description: "评价墙视口高度（px），减弱动效模式下自动切换为自适应高度。",
    },
    {
      name: "pauseOnHover",
      type: "boolean",
      defaultValue: "true",
      description: "鼠标悬停或键盘聚焦单列时，该列是否以指数阻尼平滑缓停而其余列继续巡航。",
    },
    {
      name: "label",
      type: "string",
      defaultValue: '"客户评价墙"',
      description: "外层 landmark 区域的无障碍名称（aria-label）。",
    },
    {
      name: "onSelectItem",
      type: "(item: TestimonialItem, index: number) => void",
      defaultValue: "—",
      description: "点击或按回车触发卡片选中回调（拖拽松手瞬间自动拦截误触发）。",
    },
  ],
  accessibility: [
    "外层提供语义化 <section aria-label> 区域，每张卡片采用 <figure> + <blockquote> + <figcaption> 结构，星级评分通过 sr-only 提供「评分 X / 5」文本播报。",
    "每列仅第一组原始卡片参与键盘 Tab 导航与辅助技术遍历，所有无缝循环克隆组均标记 aria-hidden 与 inert；键盘聚焦某张卡片时，所在列自动缓停并平滑微调卡片位置至可视区域。",
    "触摸按住时暂停所在列但保留页面自然垂直滚动（touch-pan-y）；系统开启 prefers-reduced-motion: reduce 时自动停止动画与遮罩并降级为静态网格。",
  ],
};
