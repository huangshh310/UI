/**
 * Carousel 的文档数据。
 */
import type { ComponentDoc } from "./registry.types";

export const CAROUSEL_DOC: ComponentDoc = {
  slug: "carousel",
  name: "Carousel",
  description:
    "工作室触感画廊轮播原语：基于原生滚动吸附，支持水平/垂直方向、多列卡片、缩略图受控联动、磨砂导航浮钮与键盘切页。",
  category: "display",
  registryName: "carousel",
  usage: `import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

export function Demo() {
  return (
    <Carousel loop aria-label="作品画廊">
      <CarouselContent>
        <CarouselItem>第一张</CarouselItem>
        <CarouselItem>第二张</CarouselItem>
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
      <CarouselDots />
    </Carousel>
  );
}`,
  createdAt: "2026-12-09",
  specimens: [
    {
      slug: "basic",
      name: "摄影样张画廊与磨砂浮钮",
      description: "组合磨砂左右导航钮、右上角等宽计数器与底部弹性伸缩胶囊指示点。",
      file: "carousel/basic.tsx",
    },
    {
      slug: "multi-card",
      name: "双列卡片滚动吸附",
      description: "通过为 CarouselItem 设置 sm:basis-1/2，一次并排呈现多张器物卡片。",
      file: "carousel/multi-card.tsx",
      directory: false,
    },
    {
      slug: "thumbnails",
      name: "缩略图双向联动画廊",
      description: "通过受控 index / onIndexChange 与底部缩略图网格双向同步选中态。",
      file: "carousel/thumbnails.tsx",
      directory: false,
    },
    {
      slug: "vertical",
      name: "垂直播报卡片流",
      description: '开启 orientation="vertical" 切换纵向吸附与上下导航箭头。',
      file: "carousel/vertical.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "orientation",
      type: '"horizontal" | "vertical"',
      defaultValue: '"horizontal"',
      description: "控制滚动吸附与键盘方向键切页方向",
    },
    {
      name: "index",
      type: "number",
      defaultValue: "—",
      description: "受控的当前展示索引（从 0 开始）",
    },
    {
      name: "defaultIndex",
      type: "number",
      defaultValue: "0",
      description: "非受控的初始索引",
    },
    {
      name: "loop",
      type: "boolean",
      defaultValue: "false",
      description: "是否首尾循环",
    },
    {
      name: "autoplayInterval",
      type: "number",
      defaultValue: "—",
      description: "自动轮播毫秒间隔（≥500）；遵守 prefers-reduced-motion，悬停或聚焦时暂停",
    },
    {
      name: "labels",
      type: "Partial<CarouselLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖无障碍文案：region、previous、next、goTo(index, count)",
    },
    {
      name: "onIndexChange",
      type: "(index: number) => void",
      defaultValue: "—",
      description: "翻页、点击指示点、键盘切页或滚动吸附导致索引变化时触发",
    },
  ],
  accessibility: [
    '容器采用 <section aria-roledescription="carousel">，可访问名称取 aria-label 或 labels.region，支持方向键及 Home/End 切页。',
    "所有导航钮与指示点均使用原生 <button>，aria-label 可经 labels 覆盖，当前指示点带 aria-current 状态。",
  ],
};
