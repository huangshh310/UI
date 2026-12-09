/**
 * Bubble 的文档数据：示例清单、API 表格与可访问性说明。
 */
import BubbleBasicDemo from "@/demos/bubble/basic";
import BubbleCollapsibleDemo from "@/demos/bubble/collapsible";
import BubbleGroupedDemo from "@/demos/bubble/grouped";
import BubbleQuickRepliesDemo from "@/demos/bubble/quick-replies";
import BubbleReactionsDemo from "@/demos/bubble/reactions";
import BubbleVariantsDemo from "@/demos/bubble/variants";
import type { ComponentDoc } from "./registry.types";

export const BUBBLE_DOC: ComponentDoc = {
  slug: "bubble",
  name: "Bubble",
  description:
    "触感雕塑风对话气泡原语：支持连续消息有机群组圆角、七种表面材质、半嵌悬浮表情反应贴纸与快捷回复气泡。",
  category: "display",
  registryName: "bubble",
  dependencies: ["class-variance-authority"],
  usage: `import {
  Bubble,
  BubbleContent,
  BubbleGroup,
  BubbleMeta,
} from "@/components/ui/bubble";

export function Demo() {
  return (
    <BubbleGroup align="end">
      <Bubble>
        <BubbleContent>第一条连续消息</BubbleContent>
      </Bubble>
      <Bubble tail>
        <BubbleContent>第二条自动收紧内侧圆角</BubbleContent>
        <BubbleMeta>11:28</BubbleMeta>
      </Bubble>
    </BubbleGroup>
  );
}`,
  createdAt: "2026-12-09",
  specimens: [
    {
      slug: "basic",
      name: "双边对话流与附件内嵌",
      description: "结合 Avatar、尾标气泡与 Attachment 磨砂卡，呈现轻盈的双边工作室对话。",
      file: "bubble/basic.tsx",
      Demo: BubbleBasicDemo,
    },
    {
      slug: "grouped",
      name: "连续消息有机群组",
      description: "使用 BubbleGroup 包裹同一发送者的多条消息，相接内侧圆角自动收紧衔接。",
      file: "bubble/grouped.tsx",
      Demo: BubbleGroupedDemo,
      directory: false,
    },
    {
      slug: "reactions",
      name: "边缘悬浮表情贴纸",
      description: "BubbleReactions 半嵌在气泡底边，支持点击实时切换激活态与计数。",
      file: "bubble/reactions.tsx",
      Demo: BubbleReactionsDemo,
      directory: false,
    },
    {
      slug: "collapsible",
      name: "长回复折叠展开",
      description: "结合 Collapsible 在气泡内部平滑展开与收起详细内容。",
      file: "bubble/collapsible.tsx",
      Demo: BubbleCollapsibleDemo,
      directory: false,
    },
    {
      slug: "quick-replies",
      name: "快捷回复气泡选项",
      description: "使用 BubbleChoice 渲染柔紫浮舱选项按钮，点击即转为发出气泡。",
      file: "bubble/quick-replies.tsx",
      Demo: BubbleQuickRepliesDemo,
      directory: false,
    },
    {
      slug: "variants",
      name: "七种表面材质与无框长文",
      description:
        "完整对比 signal / paper / glass / tinted / outlined / destructive / ghost 七种形态。",
      file: "bubble/variants.tsx",
      Demo: BubbleVariantsDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "align",
      type: '"start" | "end"',
      defaultValue: '"start"',
      description: "气泡对齐方向；置于 BubbleGroup 内时自动继承组对齐方向",
    },
    {
      name: "variant",
      type: '"signal" | "paper" | "glass" | "tinted" | "outlined" | "destructive" | "ghost"',
      defaultValue: 'start 为 "paper" / end 为 "signal"',
      description: "七种表面材质；ghost 去掉外框适合长文排版",
    },
    {
      name: "tail",
      type: "boolean",
      defaultValue: "false",
      description: "是否在发送者一侧底角雕刻轻盈水滴微尾标",
    },
    {
      name: "size",
      type: '"default" | "sm"',
      defaultValue: '"default"',
      description: "气泡内边距与字号规格",
    },
    {
      name: "BubbleReaction.active",
      type: "boolean",
      defaultValue: "false",
      description: "标记表情反应是否处于当前用户已点亮状态（同步 aria-pressed）",
    },
  ],
  accessibility: [
    'BubbleReaction 与 BubbleChoice 使用原生 <button type="button">，内置焦点环与 aria-pressed 激活态语义。',
    "所有 7 种表面变体与激活态反应胶囊在浅色、深色主题下均满足 WCAG AA >= 4.5:1 对比度要求。",
    "遵循 prefers-reduced-motion：减少动态效果时自动停用微抬与过渡动画。",
  ],
};
