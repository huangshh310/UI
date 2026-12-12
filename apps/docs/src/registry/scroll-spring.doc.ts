/**
 * ScrollSpring 的文档数据：示例清单、API 表格、可访问性说明。
 */
import ScrollSpringCompareDemo from "@/demos/scroll-spring/compare";
import ScrollSpringCustomDemo from "@/demos/scroll-spring/custom";
import type { ComponentDoc } from "./registry.types";

export const SCROLL_SPRING_DOC: ComponentDoc = {
  slug: "scroll-spring",
  name: "ScrollSpring",
  description:
    "流式跟随弹簧滚动容器：EMA 学习文本增长速率同速滑行、最多尾随 32px，稳态流读作一次连续滑动；上滑手势解绑、回底附近自动重绑，热路径直写 scrollTop 零 React 重渲染，reduced-motion 直接贴底。",
  category: "ai",
  registryName: "scroll-spring",
  dependencies: ["clsx", "tailwind-merge"],
  usage: `import { ScrollSpring } from "@/components/ui/scroll-spring";

export function Demo() {
  return (
    <ScrollSpring className="h-64">
      {messages.map((message) => (
        <p key={message.id}>{message.text}</p>
      ))}
    </ScrollSpring>
  );
}`,
  createdAt: "2026-12-12",
  specimens: [
    {
      slug: "scroll-spring-compare",
      name: "弹簧与二元贴底对照",
      description:
        "同一份 token 流灌进两个面板：左侧弹簧跟随连续滑行，右侧每次更新瞬间吸底，直观对比流式阅读的运动质量差异。",
      file: "scroll-spring/compare.tsx",
      Demo: ScrollSpringCompareDemo,
    },
    {
      slug: "scroll-spring-custom",
      name: "hook 形态与回底按钮",
      description:
        "useScrollSpring 接入自定义滚动区：上滑解绑后浮出带回底计数的按钮，点击重新绑定；灌入长回复观察爆发式增长的弹簧追赶。",
      file: "scroll-spring/custom.tsx",
      Demo: ScrollSpringCustomDemo,
    },
  ],
  api: [
    {
      name: "active",
      type: "boolean",
      defaultValue: "true",
      description:
        "是否启用流式跟随。false 时是普通滚动容器；从 false 切回 true 会重新绑定并立即钉到底部。",
    },
    {
      name: "useScrollSpring({ ref?, active? })",
      type: "{ ref, following, scrollToBottom }",
      defaultValue: "—",
      description:
        "hook 形态：传入外部滚动元素 ref 或使用返回的 ref；following 是唯一的状态输出（弹簧逐帧滚动不进 React），scrollToBottom 重新绑定并立即贴底。",
    },
    {
      name: "data-following",
      type: '"true" | "false"',
      defaultValue: '"true"',
      description: "容器属性镜像跟随状态，可用 CSS 选择器定制解绑时的视觉反馈（如底部渐隐遮罩）。",
    },
  ],
  accessibility: [
    "纯滚动容器可键盘聚焦（tabIndex=0 + inset 焦点环），方向键翻页可用；ArrowUp/PageUp/Home 上滚即解绑跟随。",
    "prefers-reduced-motion 下不做弹簧滑行，内容增长直接贴底，与普通贴底容器行为一致。",
    "与 MessageScroller 的分工：MessageScroller 是二元贴底原语（瞬间吸底、加载更早、未读徽标、回合导航）；ScrollSpring 只做流式增长期的运动质量。需要完整聊天滚动语义用 MessageScroller，需要流式跟随质感用 ScrollSpring。",
  ],
};
