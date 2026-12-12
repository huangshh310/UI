import type { AgentCursor, DocComment } from "./agent-cursors.types.js";

export interface Anchor {
  x: number;
  y: number;
}
export interface CursorBox extends Anchor {
  width: number;
  height: number;
}
export interface Placement extends Anchor {
  boxes: CursorBox[];
  lineHeight: number;
}

const relativeBox = (bounds: DOMRect, origin: DOMRect): CursorBox => ({
  x: bounds.left - origin.left,
  y: bounds.top - origin.top,
  width: bounds.width,
  height: bounds.height,
});

const imagePosition = (image: Element, cursor: AgentCursor, origin: DOMRect) => {
  const box = relativeBox(image.getBoundingClientRect(), origin);
  const point = cursor.point ?? "center";
  const middle = point === "center";
  const x = box.x + box.width * (middle ? 0.5 : Number(point.endsWith("right")));
  const y = box.y + box.height * (middle ? 0.5 : Number(point.startsWith("bottom")));
  return { x, y, boxes: cursor.select ? [box] : [], lineHeight: 0 };
};

// Range 以原文分段为边界，跨建议的选区不会把新增文字重复计入。
const textPieces = (block: Element, insert: string | undefined) => {
  if (insert !== undefined) {
    const target = Array.from(block.querySelectorAll<HTMLElement>("[data-insert]")).find(
      (n) => n.dataset.insert === insert,
    );
    return target ? [target] : [];
  }
  if (block.hasAttribute("data-comment-text")) return [block];
  return Array.from(block.querySelectorAll<HTMLElement>("[data-source]"));
};

const readPiece = (
  piece: Element,
  range: Range,
  at: number,
  extent: number,
  boxes: CursorBox[],
  origin: DOMRect,
) => {
  const text = piece.firstChild;
  if (!text || text.nodeType !== Node.TEXT_NODE || !range.getClientRects) return;
  const base = Number(piece.getAttribute("data-source") ?? 0);
  const size = text.textContent?.length ?? 0;
  let caret: DOMRect | undefined;
  if (at >= base) {
    range.setStart(text, Math.min(size, Math.max(0, at - base)));
    range.collapse(true);
    caret = range.getClientRects()[0];
  }
  const start = Math.max(0, Math.min(at, extent) - base);
  const end = Math.min(size, Math.max(at, extent) - base);
  if (end <= start) return caret;
  range.setStart(text, start);
  range.setEnd(text, end);
  for (const rect of Array.from(range.getClientRects())) boxes.push(relativeBox(rect, origin));
  return caret;
};
const textPosition = (block: Element, cursor: AgentCursor, origin: DOMRect): Placement => {
  const at = cursor.at ?? 0;
  const extent = at + (cursor.select ?? 0);
  const boxes: CursorBox[] = [];
  let caret: DOMRect | undefined;
  const range = block.ownerDocument.createRange();
  for (const piece of textPieces(block, cursor.in)) {
    caret = readPiece(piece, range, at, extent, boxes, origin) ?? caret;
  }
  const box = relativeBox(caret ?? block.getBoundingClientRect(), origin);
  return { x: box.x, y: box.y + box.height * 0.6, lineHeight: box.height, boxes };
};

const commentTarget = (pin: Element) => {
  const id = pin.getAttribute("aria-controls");
  return id ? pin.ownerDocument.getElementById(id)?.querySelector("[data-comment-text]") : null;
};

const commentPosition = (block: Element, comment: DocComment, origin: DOMRect) => {
  if (comment.at !== undefined)
    return textPosition(block, { block: comment.block, at: comment.at }, origin);
  const box = relativeBox(block.getBoundingClientRect(), origin);
  return {
    x: comment.x === undefined ? box.x - 26 : origin.width * comment.x,
    y: box.y + (comment.y ?? 0),
  };
};

export const measureCursors = (
  page: HTMLElement,
  cursors: Readonly<Record<string, AgentCursor | null>>,
  comments: readonly DocComment[],
) => {
  const origin = page.getBoundingClientRect();
  const blocks = new Map<string, Element>();
  const pins = new Map<string, Anchor>();
  const placements = new Map<string, Placement>();
  for (const node of page.querySelectorAll<HTMLElement>("[data-block]"))
    blocks.set(node.dataset.block!, node);
  for (const comment of comments) {
    const block = blocks.get(comment.block);
    if (!block) continue;
    const spot = commentPosition(block, comment, origin);
    pins.set(comment.id, { x: Math.max(0, Math.min(origin.width - 28, spot.x)), y: spot.y });
  }
  for (const pin of page.querySelectorAll<HTMLElement>("[data-comment-pin]")) {
    const target = commentTarget(pin);
    if (target) blocks.set(pin.dataset.commentPin!, target);
  }
  for (const [id, cursor] of Object.entries(cursors)) {
    if (!cursor) continue;
    const block = blocks.get(cursor.block);
    if (!block) continue;
    const image = block.querySelector("[data-image]");
    const spot = image ? imagePosition(image, cursor, origin) : textPosition(block, cursor, origin);
    placements.set(id, spot);
  }
  return { placements, pins };
};
