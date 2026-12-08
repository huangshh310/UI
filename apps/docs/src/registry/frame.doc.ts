/**
 * Frame 的文档数据：示例清单、API 表格、可访问性说明。
 */
import FrameBasicDemo from "@/demos/frame/basic";
import FrameStackedDemo from "@/demos/frame/stacked";
import type { ComponentDoc } from "./registry.types";

export const FRAME_DOC: ComponentDoc = {
  slug: "frame",
  name: "Frame",
  description:
    "带外壳的节段容器：面板同心圆角嵌套、header/footer 镀铬栏，inverse/ghost 变体在一处改指向即同步整组面板，支持间距分级与 stacked/dense 合并布局。",
  category: "display",
  registryName: "frame",
  dependencies: ["class-variance-authority"],
  usage: `import {
  Frame,
  FrameDescription,
  FrameFooter,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "@/components/ui/frame";

export function Demo() {
  return (
    <Frame>
      <FrameHeader>
        <FrameTitle>Section header</FrameTitle>
        <FrameDescription>Description</FrameDescription>
      </FrameHeader>
      <FramePanel>Content</FramePanel>
      <FrameFooter>Footer</FrameFooter>
    </Frame>
  );
}`,
  createdAt: "2026-12-08",
  specimens: [
    {
      slug: "basic",
      name: "基本用法",
      description: "header/panel/footer 三段结构；面板同心圆角自动跟随外壳。",
      file: "frame/basic.tsx",
      Demo: FrameBasicDemo,
    },
    {
      slug: "stacked",
      name: "堆叠与变体",
      description:
        "stacked 合并相邻面板接缝；inverse 反转面板底色、ghost 移除外框、dense 齐平边框。",
      file: "frame/stacked.tsx",
      Demo: FrameStackedDemo,
    },
  ],
  api: [
    {
      name: "variant",
      type: '"default" | "inverse" | "ghost"',
      defaultValue: '"default"',
      description: "表面形态；inverse 反转面板底色，ghost 移除外壳边框与背景",
    },
    {
      name: "spacing",
      type: '"xs" | "sm" | "default" | "lg"',
      defaultValue: '"default"',
      description: "面板与镀铬栏的内边距分级",
    },
    {
      name: "stacked",
      type: "boolean",
      defaultValue: "false",
      description: "相邻面板合并接缝：共享边框并剪平中间圆角",
    },
    {
      name: "dense",
      type: "boolean",
      defaultValue: "false",
      description: "外壳内边距归零，面板负外边距与外边框齐平",
    },
    {
      name: "FramePanel.fit",
      type: "boolean",
      defaultValue: "false",
      description: "面板按内容收缩；默认拉伸铺满外壳可用空间",
    },
  ],
  accessibility: [
    "FrameHeader/FrameFooter 输出 header/footer 语义元素：在 article/section 内是分节镀铬栏，裸用时按 HTML 规则成为 banner/contentinfo 地标；多实例页面建议将 Frame 置于分节元素内。",
    "纯布局组件无交互行为，焦点顺序由内容自身决定。",
  ],
};
