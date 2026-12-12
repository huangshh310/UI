/**
 * StreamText 的文档数据：示例清单、API 表格、可访问性说明。
 */
import StreamTextBasicDemo from "@/demos/stream-text/basic";
import StreamTextModesDemo from "@/demos/stream-text/modes";
import type { ComponentDoc } from "./registry.types";

export const STREAM_TEXT_DOC: ComponentDoc = {
  slug: "stream-text",
  name: "StreamText",
  description:
    "流式 AI 文本的平滑逐词揭示引擎：把网络块状到达的 delta 匀速化，英文按词、中文逐字对齐揭示，新词带轻盈淡入，结束瞬间立即吸附全文。",
  category: "ai",
  registryName: "stream-text",
  dependencies: ["clsx", "tailwind-merge"],
  usage: `import { StreamText } from "@/components/ui/stream-text";

export function Example() {
  return <StreamText text={streamedText} streaming={isStreaming} showCursor fade />;
}`,
  createdAt: "2026-12-11",
  specimens: [
    {
      slug: "basic",
      name: "块状 delta 的匀速揭示",
      description:
        "以真实网络的抖动节奏推送文本（3-11 字符/次、60-140ms 间隔），StreamText 匀速展开并对齐词边界；流式进行中显示脉冲光标，结束立即吸附。",
      file: "stream-text/basic.tsx",
      Demo: StreamTextBasicDemo,
    },
    {
      slug: "modes",
      name: "非流式直出与 fade 降级",
      description:
        "历史消息永远直出原文不重播；fade 关闭后保留节奏揭示但静默落位；支持句子内联混排。",
      file: "stream-text/modes.tsx",
      Demo: StreamTextModesDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "text",
      type: "string",
      defaultValue: "必填",
      description:
        "当前已到达的完整文本；流式期间持续追加（仅尾部追加才参与平滑，整体替换立即吸附）。",
    },
    {
      name: "streaming",
      type: "boolean",
      defaultValue: "true",
      description: "是否仍在流式输出；结束的一瞬间立即吸附全文，非流式永远直出原文。",
    },
    {
      name: "fade",
      type: "boolean",
      defaultValue: "true",
      description: "新揭示的每个词带约 260ms 淡入上浮；关闭后保留匀速节奏但静默落位。",
    },
    {
      name: "showCursor",
      type: "boolean",
      defaultValue: "false",
      description: "流式期间在末尾渲染脉冲竖条光标（data-slot=stream-text-cursor），结束自动消失。",
    },
  ],
  accessibility: [
    "遵循 prefers-reduced-motion：减少动态效果时直出原文，不播放逐词淡入。",
    "光标槽位带 aria-hidden，屏幕阅读器只会读到完整文本内容；非流式与替换更新永不重播，避免阅读顺序错乱。",
  ],
};
