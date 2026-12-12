/**
 * QuoteSelection 的原文文本流与引用匹配：跨节点拼接、空白折叠定位。
 * 设计灵感来自 t3code（MIT License）的 assistantTextSelection 文本流思路，
 * 刻意简化为纯文本节点拼接：引用定位只需找到文本，不需要块级结构映射。
 */

/** 容器内按文档序排列的文本节点（跳过 script/style 与空文本） */
export const collectTextNodes = (container: HTMLElement): Text[] => {
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) => {
      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      const tag = parent.tagName;
      if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT") {
        return NodeFilter.FILTER_REJECT;
      }
      return (node.textContent ?? "").length > 0
        ? NodeFilter.FILTER_ACCEPT
        : NodeFilter.FILTER_REJECT;
    },
  });
  const nodes: Text[] = [];
  let current = walker.nextNode();
  while (current) {
    nodes.push(current as Text);
    current = walker.nextNode();
  }
  return nodes;
};

export interface QuoteTextStream {
  nodes: Text[];
  /** 节点起始偏移（相对拼接全文） */
  starts: number[];
  /** 拼接后的完整文本 */
  full: string;
}

/** 拼接文本流并记录每个节点的起始偏移 */
export const buildTextStream = (nodes: Text[]): QuoteTextStream => {
  const starts: number[] = [];
  let full = "";
  for (const node of nodes) {
    starts.push(full.length);
    full += node.textContent ?? "";
  }
  return { nodes, starts, full };
};

/**
 * 折叠连续空白为单个空格，同时记录每个折叠后字符在原文中的下标。
 * 引用 chip 里的文本与渲染 DOM 的空白形态常有差异（换行、缩进），折叠匹配让定位更稳。
 */
export const foldWithMap = (text: string): { folded: string; map: number[] } => {
  let folded = "";
  const map: number[] = [];
  let pendingSpaceIndex = -1;
  for (const [index, char] of Array.from(text).entries()) {
    if (/\s/.test(char)) {
      if (folded.length > 0 && pendingSpaceIndex === -1) pendingSpaceIndex = index;
      continue;
    }
    if (pendingSpaceIndex !== -1) {
      folded += " ";
      map.push(pendingSpaceIndex);
      pendingSpaceIndex = -1;
    }
    folded += char;
    map.push(index);
  }
  return { folded, map };
};

/** 在折叠文本中查找引用，返回原文中的起始/结束偏移（end 为排他边界） */
export const findQuoteOffsets = (
  full: string,
  quote: string,
): { start: number; end: number } | null => {
  // 快路径：原文精确匹配（无需折叠开销，也覆盖无空白的常见情形）
  const exact = full.indexOf(quote);
  if (exact !== -1) return { start: exact, end: exact + quote.length };

  const { folded: foldedQuote } = foldWithMap(quote.replace(/\r\n/g, "\n").trim());
  if (foldedQuote.length === 0) return null;
  const { folded: foldedFull, map } = foldWithMap(full);
  const hit = foldedFull.indexOf(foldedQuote);
  if (hit === -1) return null;
  const startOriginal = map[hit];
  const lastOriginal = map[hit + foldedQuote.length - 1];
  if (startOriginal === undefined || lastOriginal === undefined) return null;
  return { start: startOriginal, end: lastOriginal + 1 };
};

/** 把原文偏移换算为（文本节点, 节点内偏移） */
const offsetToPoint = (
  stream: QuoteTextStream,
  offset: number,
): { node: Text; offset: number } | null => {
  for (const [index, node] of stream.nodes.entries()) {
    const start = stream.starts[index];
    if (start === undefined) continue;
    const end = start + (node.textContent ?? "").length;
    // 结束边界允许落在节点末尾（offset === end）
    if (offset >= start && offset <= end) {
      return { node, offset: offset - start };
    }
  }
  return null;
};

/** 由原文起止偏移构造 Range；端点跨节点映射失败时返回 null */
export const rangeFromOffsets = (
  stream: QuoteTextStream,
  start: number,
  end: number,
): Range | null => {
  const startPoint = offsetToPoint(stream, start);
  const endPoint = offsetToPoint(stream, end);
  if (!startPoint || !endPoint) return null;
  const range = document.createRange();
  range.setStart(startPoint.node, startPoint.offset);
  range.setEnd(endPoint.node, endPoint.offset);
  return range;
};

/** 一站式查找：在容器文本流中定位引用并返回 Range */
export const findQuoteRange = (container: HTMLElement, quote: string): Range | null => {
  const nodes = collectTextNodes(container);
  if (nodes.length === 0) return null;
  const stream = buildTextStream(nodes);
  const offsets = findQuoteOffsets(stream.full, quote);
  if (!offsets) return null;
  return rangeFromOffsets(stream, offsets.start, offsets.end);
};
