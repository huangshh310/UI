import CardBasicDemo from "@/demos/card/basic";
import CardCompactDemo from "@/demos/card/compact";
import CardMetricsDemo from "@/demos/card/metrics";
import CardPreferencesDemo from "@/demos/card/preferences";
import CardVariantsDemo from "@/demos/card/variants";
import CardWithMenuDemo from "@/demos/card/with-menu";
import CardWorkshopPassDemo from "@/demos/card/workshop-pass";
import type { ComponentDoc } from "./registry.types";

export const CARD_DOC: ComponentDoc = {
  slug: "card",
  name: "Card",
  description:
    "圆角发丝边线与顶边高光卡片容器，提供五种表面材质、紧凑规格、全宽 CardMedia 封面槽、CardAction 操作位与托盘页脚。",
  category: "display",
  registryName: "card",
  dependencies: ["class-variance-authority"],
  usage: `import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardMedia,
  CardTitle,
} from "@/components/ui/card";

<Card variant="elevated">
  <CardMedia aspect="video">
    <img src="/cover.jpg" alt="封面" />
  </CardMedia>
  <CardHeader>
    <CardTitle>青釉器物展</CardTitle>
    <CardAction>展期中</CardAction>
  </CardHeader>
  <CardContent>正文内容</CardContent>
</Card>`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "basic",
      name: "画报封面卡与收藏托盘",
      description: "组合 CardMedia 全宽封面图、悬浮微缩放、状态徽章与交互式收藏页脚托盘。",
      file: "card/basic.tsx",
      Demo: CardBasicDemo,
    },
    {
      slug: "with-menu",
      name: "带操作菜单的协作卡片",
      description: "通过 CardAction 挂载可交互 Menu 下拉操作，底部搭配协作者 Avatar 与快捷入口。",
      file: "card/with-menu.tsx",
      Demo: CardWithMenuDemo,
      directory: false,
    },
    {
      slug: "workshop-pass",
      name: "精选驻留通行方案卡",
      description: "结合信号紫微光边框、等宽标价、权益清单与满宽信号按钮构建焦点方案卡。",
      file: "card/workshop-pass.tsx",
      Demo: CardWorkshopPassDemo,
      directory: false,
    },
    {
      slug: "preferences",
      name: "轻盈偏好控制卡",
      description: "在卡片主体中组合 Switch 与 Separator，呈现呼吸感十足的设置面板。",
      file: "card/preferences.tsx",
      Demo: CardPreferencesDemo,
      directory: false,
    },
    {
      slug: "compact",
      name: "紧凑规格双列画廊卡",
      description: '开启 size="sm" 自动收紧所有子插槽间距与字号，搭配 CardMedia 适合密集画廊。',
      file: "card/compact.tsx",
      Demo: CardCompactDemo,
      directory: false,
    },
    {
      slug: "metrics",
      name: "可交互趋势指标卡片组",
      description: '使用 variant="interactive" 与 size="sm" 呈现三列指标卡与悬停抬升反馈。',
      file: "card/metrics.tsx",
      Demo: CardMetricsDemo,
      directory: false,
    },
    {
      slug: "variants",
      name: "表面材质层级与磨砂透光对比",
      description: "对比 default / elevated / subtle / glass 四种材质与 CardAction 右上角对齐。",
      file: "card/variants.tsx",
      Demo: CardVariantsDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "variant",
      type: '"default" | "elevated" | "interactive" | "glass" | "subtle"',
      defaultValue: '"default"',
      description: "卡片表面材质与悬停反馈层级",
    },
    {
      name: "size",
      type: '"default" | "sm"',
      defaultValue: '"default"',
      description: "内边距与标题字号密度规格，子插槽自动联动响应",
    },
    {
      name: "CardMedia.aspect",
      type: '"auto" | "video" | "wide" | "square"',
      defaultValue: '"auto"',
      description: "全宽出血封面媒体槽的纵横比预设，支持 data-zoom 悬停缓动缩放",
    },
    {
      name: "CardAction",
      type: "HTMLDivElement",
      defaultValue: "—",
      description: "置于 CardHeader 右上角的徽章或下拉菜单操作槽",
    },
    {
      name: "CardFooter.muted",
      type: "boolean",
      defaultValue: "false",
      description: "启用带顶部分隔线的柔和托盘页脚",
    },
  ],
  accessibility: [
    "使用非标题段落标签承载 CardTitle，嵌入任意页面层级都不会破坏标题大纲顺序。",
    "所有内嵌操作按钮、菜单触发器与开关控件均提供明确无障碍名称与键盘焦点环。",
  ],
};
