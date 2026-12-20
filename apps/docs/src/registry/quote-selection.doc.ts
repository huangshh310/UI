/**
 * QuoteSelection 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const QUOTE_SELECTION_DOC: ComponentDoc = {
  slug: "quote-selection",
  name: "QuoteSelection",
  description:
    "划词引用工具链：在 assistant 消息上划词选中后，选区末端浮出玻璃操作条；确认引用生成截断预览的 chip 供 composer 携带，点击 chip 跳回原文并以 CSS Custom Highlight 高亮闪烁——高亮工作在绘制层，不改写原文 DOM。",
  category: "ai",
  registryName: "quote-selection",
  usage: `import { QuoteChip, QuoteSelectionBar, locateQuote, useQuoteSelection } from "@/components/ui/quote-selection";
import { useRef, useState } from "react";

export function Demo() {
  const transcriptRef = useRef<HTMLDivElement>(null);
  const [quotes, setQuotes] = useState([]);
  const selection = useQuoteSelection({
    containerRef: transcriptRef,
    onQuote: (quote) => setQuotes((prev) => [...prev, quote]),
  });

  return (
    <>
      <div {...selection.containerProps}>assistant 消息文本</div>
      {selection.bar && (
        <QuoteSelectionBar
          {...selection.bar}
          onQuote={selection.commit}
          labels={{ quote: "引用到对话" }}
        />
      )}
      {quotes.map((quote) => (
        <QuoteChip
          key={quote.text}
          quote={quote}
          onLocate={() => locateQuote({ container: transcriptRef.current, text: quote.text })}
          onRemove={() => setQuotes((prev) => prev.filter((item) => item !== quote))}
        />
      ))}
    </>
  );
}`,
  createdAt: "2026-12-12",
  specimens: [
    {
      slug: "quote-selection-basic",
      name: "划词引用",
      description: "在消息上划词浮出引用条，确认生成 chip，点击 chip 跳回原文高亮闪烁。",
      file: "quote-selection/basic.tsx",
    },
    {
      slug: "quote-selection-composer",
      name: "Composer 集成",
      description: "多条消息划词引用汇入 composer 草稿区，跳转与移除独立的完整操作链。",
      file: "quote-selection/composer.tsx",
    },
  ],
  api: [
    {
      name: "useQuoteSelection(options)",
      type: "{ bar, containerProps, commit, dismiss }",
      defaultValue: "—",
      description:
        "划词手势控制器：containerProps 展开到消息容器上（含回调 ref），bar 为浮条定位状态。",
    },
    {
      name: "options.containerRef",
      type: "RefObject<T | null>",
      defaultValue: "—",
      description: "可选容器引用：hook 通过回调 ref 同步容器元素，供 locateQuote 定位使用。",
    },
    {
      name: "options.onQuote",
      type: "(quote: QuoteSelection) => void",
      defaultValue: "—",
      description: "确认引用回调：quote.text 为折叠空白后的引用全文，truncated 标记截断。",
    },
    {
      name: "options.maxTextLength",
      type: "number",
      defaultValue: "2000",
      description: "引用文本长度上限，超出截断并标记 truncated，防止超长引用撑爆 composer。",
    },
    {
      name: "QuoteSelectionBar.left",
      type: "number",
      defaultValue: "—",
      description: "浮条的视口 fixed 横坐标，通常展开 selection.bar 传入。",
    },
    {
      name: "QuoteSelectionBar.top",
      type: "number",
      defaultValue: "—",
      description: "浮条的视口 fixed 纵坐标：锚在选区末行并钳进视口。",
    },
    {
      name: "QuoteSelectionBar.placement",
      type: '"top" | "bottom"',
      defaultValue: '"top"',
      description: "浮条相对选区的方位；上方空间不足时 hook 翻转为 bottom。",
    },
    {
      name: "QuoteSelectionBar.onQuote",
      type: "() => void",
      defaultValue: "—",
      description: "点击引用按钮回调（通常传 selection.commit）；未提供时不渲染按钮。",
    },
    {
      name: "QuoteSelectionBar.labels",
      type: "Partial<QuoteSelectionBarLabels>",
      defaultValue: '{ quote: "引用", toolbar: "划词引用操作" }',
      description: "覆盖按钮文字 quote 与 toolbar 无障碍名称。",
    },
    {
      name: "QuoteChip.quote",
      type: "QuoteSelection",
      defaultValue: "—",
      description: "引用内容；预览文本折叠连续空白后按 maxPreviewLength 截断。",
    },
    {
      name: "QuoteChip.maxPreviewLength",
      type: "number",
      defaultValue: "28",
      description: "预览文本长度上限（折叠空白后的字符数）。",
    },
    {
      name: "QuoteChip.onLocate",
      type: "() => void",
      defaultValue: "—",
      description: "点击预览跳回原文（通常调用 locateQuote）；未提供时预览为纯文本。",
    },
    {
      name: "QuoteChip.onRemove",
      type: "() => void",
      defaultValue: "—",
      description: "提供时渲染独立的移除按钮，点击不会触发定位。",
    },
    {
      name: "QuoteChip.labels",
      type: "Partial<QuoteChipLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖定位按钮名称 locate(preview) 与移除按钮名称 remove。",
    },
    {
      name: "locateQuote({ container, text, scroll? })",
      type: "Range | null",
      defaultValue: "—",
      description:
        "跨节点文本流中折叠匹配引用并滚动定位；命中返回 Range，找不到或输入超长（>4000）返回 null。",
    },
  ],
  accessibility: [
    "浮条按钮是语义 button 且键盘可达（focus-visible 焦点环）；容器角色为 toolbar 并带名称（可经 labels.toolbar 覆盖）。",
    "点击浮条外、容器内按下、滚动、resize、Escape 与选区文本变化都会关闭浮条；Escape 只关浮条不清空用户的文本选区。",
    "引用高亮使用 CSS Custom Highlight API 的 ::highlight() 伪元素，不改写原文 DOM、不干扰阅读器的文本序列；API 缺失时优雅降级为仅滚动定位。",
    "prefers-reduced-motion 下高亮为静态长亮而非闪烁节拍，滚动也从平滑退化为瞬时。",
    "chip 的定位与移除是两个独立按钮（不嵌套交互元素），定位按钮 aria-label 含截断预览，移除按钮有独立名称，二者均可经 labels 覆盖。",
  ],
};
