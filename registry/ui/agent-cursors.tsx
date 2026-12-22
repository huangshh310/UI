// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { Popover } from "@base-ui/react/popover";
import { ArrowUp, Check, FileText, MousePointer2, X } from "lucide-react";
import {
  type ComponentProps,
  type ReactNode,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const agentCursorsVariants =
  "@container box-border w-full min-w-0 font-sans text-[13px] text-foreground [&_*]:box-border";
export const cursorControl =
  "cursor-pointer border-0 bg-transparent p-0 font-sans text-xs text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-1 focus-visible:ring-offset-card disabled:cursor-default";
export const cursorSurface =
  "isolate overflow-hidden rounded-xl bg-card text-card-foreground shadow-sm ring-1 ring-border";
export const cursorBody =
  "flow-root min-w-0 px-5 pt-6 pb-12 text-[14px] leading-[22px] [overflow-wrap:anywhere] @min-[520px]:px-11 @min-[520px]:pt-9";
export const cellTone = {
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  info: "bg-info/10 text-info",
  neutral: "bg-muted text-muted-foreground",
  destructive: "bg-destructive/10 text-destructive",
};
export const cursorAnimations = `
@media(prefers-reduced-motion:no-preference){
 [data-slot="agent-cursors"] [data-agent-pointer]{transition:transform var(--ui-duration-slow) var(--ui-ease-out), opacity var(--ui-duration-normal);animation:ui-pointer-in var(--ui-duration-normal) var(--ui-ease-out)}
 [data-slot="agent-cursors"] [data-typing]{transition-duration:var(--ui-duration-instant)}
 [data-slot="agent-cursors"] [data-caret]{animation:ui-caret-blink calc(4 * var(--ui-duration-normal)) steps(2) infinite}
}
@keyframes ui-pointer-in {from{opacity:0;scale:.85}}
@keyframes ui-caret-blink {50%{opacity:.2}}
`;
export interface CursorAgent {
  id: string;
  name: string;
  color?: string;
  avatar?: ReactNode;
  tint?: string;
  cost?: number;
}

export interface DocBlock {
  id: string;
  kind?: "title" | "heading" | "paragraph" | "item" | "code" | "image" | "table";
  text?: string;
  rows?: readonly (readonly DocBlock[])[];
  tone?: "success" | "warning" | "info" | "neutral" | "destructive";
  src?: string;
  loading?: boolean;
  alt?: string;
  width?: number;
  ratio?: number;
  float?: "left" | "right";
}

export interface AgentCursor {
  block: string;
  at?: number;
  in?: string;
  select?: number;
  point?: "center" | "top-left" | "top-right" | "bottom-left" | "bottom-right";
  doing?: string;
  typing?: boolean;
}

export interface DocSuggestion {
  id: string;
  agent: string;
  block: string;
  at: number;
  remove?: number;
  insert?: string;
  note?: string;
}

export interface DocComment {
  id: string;
  agent: string;
  block: string;
  at?: number;
  x?: number;
  y?: number;
  text: string;
  open?: boolean;
}

export interface CursorTab {
  id: string;
  label: string;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface AgentCursorsData {
  agents: readonly CursorAgent[];
  blocks: readonly DocBlock[];
  cursors: Readonly<Record<string, AgentCursor | null>>;
  suggestions?: readonly DocSuggestion[];
  comments?: readonly DocComment[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AgentCursorsLabels extends DataStateLabels {
  untitled: string;
  online: string;
  away: string;
  follow: (label: string) => string;
  unfollow: (label: string) => string;
  suggestionsCount: (count: number) => string;
  presentCount: (count: number) => string;
  acceptAll: string;
  accept: string;
  reject: string;
  suggestionTrigger: (name: string, removed: string, inserted: string) => string;
  suggestionTitle: (name: string) => string;
  changeReplace: (removed: string, inserted: string) => string;
  changeDelete: (removed: string) => string;
  changeInsert: (inserted: string) => string;
  pendingSuggestionsSr: (count: number, note?: string) => string;
  commentTrigger: (name: string) => string;
  commentSuffixSr: string;
  resolveComment: string;
  replyLabel: string;
  replyPlaceholder: string;
  sendReply: string;
}

export interface AgentCursorsBaseProps
  extends Omit<ComponentProps<"div">, "children" | "onSelect" | "title">, DataStatusProps {
  /** 工具栏中展示的文档标题 */
  title?: ReactNode;
  /** 以像素指定协作区域高度 */
  height?: number;
  /** 顶部页签列表 */
  tabs?: readonly CursorTab[];
  /** 受控的当前页签 id */
  tab?: string;
  /** 非受控的初始页签 id */
  defaultTab?: string;
  /** 切换页签时触发 */
  onTabChange?: (id: string) => void;
  /** 受控的跟随智能体 id；null 表示不跟随 */
  following?: string | null;
  /** 非受控的初始跟随智能体 id */
  defaultFollowing?: string | null;
  /** 切换跟随状态时触发 */
  onFollowingChange?: (id: string | null) => void;
  /** 覆盖费用格式化 */
  formatCost?: (amount: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<AgentCursorsLabels>;
  /** 接受单条修改建议 */
  onAccept?: (suggestion: DocSuggestion) => void;
  /** 拒绝单条修改建议 */
  onReject?: (suggestion: DocSuggestion) => void;
  /** 接受全部修改建议；未提供时不渲染按钮 */
  onAcceptAll?: () => void;
  /** 回复评论；未提供时不渲染回复框 */
  onReply?: (comment: DocComment, text: string) => void;
  /** 解决评论；未提供时不渲染解决按钮 */
  onResolveComment?: (comment: DocComment) => void;
}

export type AgentCursorsProps<TSource = AgentCursorsData> = AgentCursorsBaseProps &
  DataSourceProps<AgentCursorsData, TSource>;
function useAnnotation(initiallyOpen: boolean) {
  const [mode, setMode] = useState<"closed" | "preview" | "pinned">(
    initiallyOpen ? "pinned" : "closed",
  );
  const triggerRef = useRef<HTMLElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const keepOpen = () =>
    mode === "pinned" ||
    triggerRef.current?.matches(":focus-visible") ||
    popupRef.current?.matches(":focus-within");
  const restoreFocus = (reason: string) => {
    if (
      (reason === "escape-key" || reason === "close-press") &&
      popupRef.current?.matches(":focus-within")
    )
      triggerRef.current?.focus({ preventScroll: true });
  };
  const onOpenChange: NonNullable<React.ComponentProps<typeof Popover.Root>["onOpenChange"]> = (
    next,
    details,
  ) => {
    if (details.reason === "trigger-hover") {
      if (keepOpen()) {
        details.cancel();
        return;
      }
      setMode(next ? "preview" : "closed");
      return;
    }
    if (!next && details.reason === "trigger-press" && mode === "preview") {
      details.cancel();
      setMode("pinned");
      return;
    }
    if (!next) restoreFocus(details.reason);
    setMode(next ? "pinned" : "closed");
  };
  return { mode, setMode, triggerRef, popupRef, onOpenChange };
}

const AnnotationSurface = ({
  popupRef,
  children,
}: {
  popupRef: React.RefObject<HTMLDivElement | null>;
  children: ReactNode;
}) => (
  <Popover.Portal>
    <Popover.Positioner
      positionMethod="fixed"
      align="start"
      sideOffset={6}
      collisionPadding={8}
      collisionAvoidance={{ side: "flip", align: "shift" }}
      className="z-(--ui-z-popover) outline-none"
    >
      <Popover.Popup
        ref={popupRef}
        initialFocus={false}
        finalFocus={false}
        tabIndex={0}
        className="box-border flex max-h-(--available-height) w-72 max-w-(--available-width) flex-col gap-2.5 overflow-y-auto overscroll-contain rounded-xl border border-solid border-border bg-popover p-3 font-sans text-sm leading-5 wrap-anywhere text-popover-foreground shadow-lg outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring"
      >
        {children}
      </Popover.Popup>
    </Popover.Positioner>
  </Popover.Portal>
);

const PIN_CLASS =
  "pointer-events-auto m-0 box-border grid size-[28px] cursor-pointer appearance-none place-items-center overflow-hidden rounded-full border-0 bg-foreground p-0 font-sans text-xs font-semibold text-background shadow-sm ring-2 ring-background outline-none hover:bg-foreground/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring";
const INLINE_CLASS =
  "inline cursor-pointer text-foreground outline-none select-text hover:bg-current/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring";

function AnnotationPopup({
  label,
  pinId,
  initiallyOpen = false,
  trigger,
  children,
}: {
  label: string;
  pinId?: string;
  initiallyOpen?: boolean;
  trigger: ReactNode;
  children: ReactNode;
}) {
  const { mode, setMode, triggerRef, popupRef, onOpenChange } = useAnnotation(initiallyOpen);
  const isPin = pinId !== undefined;
  return (
    <Popover.Root open={mode !== "closed"} onOpenChange={onOpenChange}>
      <Popover.Trigger
        ref={(el: HTMLElement | null) => {
          triggerRef.current = el;
        }}
        data-comment-pin={pinId}
        aria-label={label}
        nativeButton={isPin}
        render={isPin ? <button type="button" aria-label={label} /> : <span />}
        openOnHover
        delay={100}
        closeDelay={140}
        onFocus={() => mode === "closed" && setMode("preview")}
        className={isPin ? PIN_CLASS : INLINE_CLASS}
      >
        {trigger}
      </Popover.Trigger>
      <AnnotationSurface popupRef={popupRef}>{children}</AnnotationSurface>
    </Popover.Root>
  );
}

const AnnotationFace = ({ agent, name }: { agent: CursorAgent | undefined; name: string }) => (
  <span
    aria-hidden="true"
    className="pointer-events-none grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-foreground font-sans text-xs font-semibold text-background [&_img]:size-full [&_img]:object-cover [&_svg]:size-4"
  >
    {agent?.avatar ?? name[Symbol.iterator]().next().value}
  </span>
);
interface ContentProps {
  agents: readonly CursorAgent[];
  suggestions?: readonly DocSuggestion[];
  onAccept: AgentCursorsBaseProps["onAccept"];
  onReject: AgentCursorsBaseProps["onReject"];
  labels: AgentCursorsLabels;
}

interface BlockProps extends ContentProps {
  block: DocBlock;
}

const sourcePart = (text: string, start: number, end: number) => (
  <span data-source={start} key={start}>
    {text.slice(start, end)}
  </span>
);

const orderedEdits = (block: DocBlock, suggestions: ContentProps["suggestions"]) => {
  const edits: DocSuggestion[] = [];
  for (const edit of suggestions ?? []) {
    if (edit.block !== block.id) continue;
    const index = edits.findIndex((other) => other.at > edit.at);
    if (index < 0) edits.push(edit);
    else edits.splice(index, 0, edit);
  }
  return edits;
};

const SourceText = ({ agents, block, suggestions, onAccept, onReject, labels }: BlockProps) => {
  const text = block.text ?? "";
  const edits = orderedEdits(block, suggestions);
  if (!edits.length) return sourcePart(text, 0, text.length);
  let offset = 0;
  const chunks: ReactNode[] = [];
  for (const edit of edits) {
    const end = edit.at + (edit.remove ?? 0);
    if (edit.at < offset || end > text.length || end < edit.at) continue;
    if (edit.at > offset) chunks.push(sourcePart(text, offset, edit.at));
    chunks.push(
      <SuggestionText
        key={"edit:" + edit.id}
        suggestion={edit}
        removed={text.slice(edit.at, end)}
        agent={agents.find((a) => a.id === edit.agent)}
        onAccept={onAccept}
        onReject={onReject}
        labels={labels}
      />,
    );
    offset = end;
  }
  if (offset < text.length) chunks.push(sourcePart(text, offset, text.length));
  return chunks;
};

const imageUrl = (source: string | undefined) => {
  if (!source) return;
  try {
    const url = new URL(source, "https://localhost/");
    if (url.protocol === "https:" || url.protocol === "http:") return source;
  } catch {
    return;
  }
};

const imageWidth = (block: DocBlock) =>
  Math.min(1, Math.max(0, block.width ?? (block.float ? 0.5 : 1)));

const DocumentImage = ({ block, ...props }: BlockProps) => {
  const src = imageUrl(block.src);
  const width = imageWidth(block);
  return (
    <figure
      data-block={block.id}
      className={cn(
        "m-0 mb-4 w-full",
        block.float === "left" && "@min-[520px]:float-left @min-[520px]:mr-6",
        block.float === "right" && "@min-[520px]:float-right @min-[520px]:ml-6",
        "@min-[520px]:w-(--image-width)",
      )}
      style={{ "--image-width": width * 100 + "%" } as React.CSSProperties}
    >
      <div
        data-image=""
        className={cn(
          "overflow-hidden rounded-lg bg-muted",
          block.loading && "motion-safe:animate-pulse",
        )}
        style={{ aspectRatio: block.ratio ?? 2.5 }}
      >
        {src && !block.loading && (
          <img className="block size-full object-cover" src={src} alt={block.alt ?? ""} />
        )}
      </div>
      {block.text && (
        <figcaption className="mt-1 text-xs text-muted-foreground">
          <SourceText block={block} {...props} />
        </figcaption>
      )}
    </figure>
  );
};

const TableRow = ({
  cells,
  header,
  content,
}: {
  cells: readonly DocBlock[];
  header: boolean;
  content: ContentProps;
}) => {
  const Cell = header ? "th" : "td";
  return (
    <tr>
      {cells.map((cell) => (
        <Cell
          key={cell.id}
          data-block={cell.id}
          className={cn(
            "h-10 border-0 border-b border-solid border-border px-1 py-1 text-left @min-[520px]:px-3 @max-[320px]:text-[11px]",
            header ? "text-xs font-medium text-muted-foreground" : "text-[13px]",
          )}
        >
          <span
            className={
              cell.tone
                ? cn(
                    "inline-block max-w-full truncate rounded-md px-1.5 py-0.5 align-middle text-xs font-medium @max-[320px]:px-1 @max-[320px]:text-[11px]",
                    cellTone[cell.tone],
                  )
                : undefined
            }
          >
            <SourceText block={cell} {...content} />
          </span>
        </Cell>
      ))}
    </tr>
  );
};

const DocumentTable = ({ block, ...content }: BlockProps) => {
  const [header, ...rows] = block.rows ?? [];
  if (!header) return null;
  return (
    <div
      data-block={block.id}
      className="mb-4 clear-both overflow-hidden rounded-lg shadow-xs ring-1 ring-border"
    >
      <table className="w-full table-fixed border-collapse leading-5">
        <thead>
          <TableRow header cells={header} content={content} />
        </thead>
        <tbody>
          {rows.map((row) => (
            <TableRow key={row[0]?.id} header={false} cells={row} content={content} />
          ))}
        </tbody>
      </table>
    </div>
  );
};

const DocumentBlock = (props: BlockProps) => {
  const { block } = props;
  const text = <SourceText {...props} />;
  switch (block.kind) {
    case "title":
      return (
        <h2
          data-block={block.id}
          className="m-0 mb-3 text-[21px] leading-7 font-semibold tracking-tight"
        >
          {text}
        </h2>
      );
    case "heading":
      return (
        <h3 data-block={block.id} className="m-0 mt-5 mb-2 clear-both text-[15px] font-semibold">
          {text}
        </h3>
      );
    case "item":
      return (
        <li data-block={block.id} className="my-1">
          {text}
        </li>
      );
    case "code":
      return (
        <pre
          data-block={block.id}
          className="m-0 mb-4 clear-both rounded-lg bg-muted/55 px-3.5 py-3 font-mono text-xs leading-5 whitespace-pre-wrap"
        >
          <code>{text}</code>
        </pre>
      );
    case "image":
      return <DocumentImage {...props} />;
    case "table":
      return <DocumentTable {...props} />;
    default:
      return (
        <p data-block={block.id} className="m-0 mb-4 whitespace-pre-wrap">
          {text}
        </p>
      );
  }
};

const CursorDocument = ({ blocks, ...content }: ContentProps & { blocks: readonly DocBlock[] }) => {
  const nodes: ReactNode[] = [];
  let list: ReactNode[] = [];
  for (const [i, block] of blocks.entries()) {
    const node = <DocumentBlock key={block.id} block={block} {...content} />;
    if (block.kind !== "item") {
      nodes.push(node);
      continue;
    }
    list.push(node);
    if (blocks[i + 1]?.kind !== "item") {
      nodes.push(
        <ul key={block.id} className="m-0 mb-4 list-disc pl-5">
          {list}
        </ul>,
      );
      list = [];
    }
  }
  return (
    <div data-slot="cursor-document" className={cursorBody}>
      {nodes}
    </div>
  );
};
interface Anchor {
  x: number;
  y: number;
}
interface CursorBox extends Anchor {
  width: number;
  height: number;
}
interface Placement extends Anchor {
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

const measureCursors = (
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
interface FaceProps {
  agent: CursorAgent;
  cursors: Readonly<Record<string, AgentCursor | null>>;
  following: string | null;
  follow: (id: string) => void;
  labels: AgentCursorsLabels;
}

const Face = ({ agent, cursors, following, follow, labels }: FaceProps) => {
  const active = following === agent.id;
  const cursor = Object.hasOwn(cursors, agent.id) ? cursors[agent.id] : null;
  const label = `${agent.name} · ${cursor ? (cursor.doing ?? labels.online) : labels.away}`;
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? labels.unfollow(label) : labels.follow(label)}
      title={label}
      onClick={() => follow(agent.id)}
      className={cn(
        cursorControl,
        "inline-grid size-6 shrink-0 place-items-center rounded-full transition-colors duration-(--ui-duration-fast) hover:bg-accent [&_svg]:size-3.5",
        cursor ? "ring-1 ring-border" : "opacity-50",
      )}
      style={{
        color: agent.color,
        backgroundColor: active
          ? (agent.tint ?? "color-mix(in oklab,currentColor 15%,transparent)")
          : undefined,
      }}
    >
      <span aria-hidden="true" className="flex items-center justify-center">
        {agent.avatar ?? agent.name.slice(0, 1)}
      </span>
    </button>
  );
};

interface HeaderMetaProps {
  data: AgentCursorsData;
  following: string | null;
  follow: (id: string) => void;
  formatCost: (amount: number) => string;
  onAcceptAll?: () => void;
  labels: AgentCursorsLabels;
}

const HeaderStats = ({
  suggestionsCount,
  present,
  cost,
  formatCost,
  onAcceptAll,
  labels,
}: {
  suggestionsCount: number;
  present: number;
  cost: number;
  formatCost: (amount: number) => string;
  onAcceptAll?: () => void;
  labels: AgentCursorsLabels;
}) => (
  <>
    <span className="hidden tabular-nums @min-[520px]:inline">
      {suggestionsCount ? labels.suggestionsCount(suggestionsCount) : labels.presentCount(present)}
    </span>
    {cost > 0 && (
      <span className="hidden font-medium text-foreground tabular-nums @min-[400px]:inline">
        {formatCost(cost)}
      </span>
    )}
    {onAcceptAll && (
      <button
        type="button"
        disabled={suggestionsCount < 2}
        className={cn(
          cursorControl,
          "h-7 shrink-0 rounded-md bg-foreground px-2.5 font-medium text-background hover:bg-foreground/90 disabled:bg-muted disabled:text-muted-foreground",
        )}
        onClick={onAcceptAll}
      >
        {labels.acceptAll}
      </button>
    )}
  </>
);

const CursorHeaderMeta = ({
  data,
  following,
  follow,
  formatCost,
  onAcceptAll,
  labels,
}: HeaderMetaProps) => {
  const present = data.agents.filter(
    (a) => Object.hasOwn(data.cursors, a.id) && data.cursors[a.id],
  ).length;
  const cost = data.agents.reduce((sum, a) => sum + (a.cost ?? 0), 0);
  return (
    <>
      <div className="flex max-w-full flex-wrap items-center gap-1 @max-[320px]:mr-auto">
        {data.agents.map((agent) => (
          <Face
            key={agent.id}
            agent={agent}
            cursors={data.cursors}
            follow={follow}
            following={following}
            labels={labels}
          />
        ))}
      </div>
      <HeaderStats
        suggestionsCount={data.suggestions?.length ?? 0}
        present={present}
        cost={cost}
        formatCost={formatCost}
        onAcceptAll={onAcceptAll}
        labels={labels}
      />
    </>
  );
};

const CursorHeader = ({
  title,
  data,
  ...rest
}: Omit<HeaderMetaProps, "data"> & { title: ReactNode; data?: AgentCursorsData }) => (
  <div
    data-slot="agent-cursors-header"
    className="flex min-h-11 flex-wrap items-center gap-x-2 gap-y-1 border-0 border-b border-solid border-border px-3 py-1.5 text-xs text-muted-foreground"
  >
    <div className="mr-auto hidden min-w-0 flex-1 items-center gap-2 @min-[320px]:flex">
      <FileText aria-hidden="true" className="size-3.5 shrink-0" />
      <span className="truncate" title={typeof title === "string" ? title : undefined}>
        {title}
      </span>
    </div>
    {data && <CursorHeaderMeta data={data} {...rest} />}
  </div>
);

const ViewButtons = ({
  tabs,
  activeTab,
  onSelectTab,
}: {
  tabs: AgentCursorsBaseProps["tabs"];
  activeTab?: string;
  onSelectTab: (id: string) => void;
}) => {
  if (!tabs?.length) return null;
  return (
    <div data-slot="agent-cursors-tabs" className="mb-1.5 flex flex-wrap gap-1.5">
      {tabs.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-pressed={item.id === activeTab}
          onClick={() => onSelectTab(item.id)}
          className={cn(
            cursorControl,
            "h-7 rounded-md bg-muted px-2.5 text-muted-foreground hover:text-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-sm aria-pressed:ring-1 aria-pressed:ring-border",
          )}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
};
const DEFAULT_AGENT_CURSORS_LABELS: AgentCursorsLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  untitled: "未命名",
  online: "在线",
  away: "已离开",
  follow: (label) => `跟随${label}`,
  unfollow: (label) => `取消跟随${label}`,
  suggestionsCount: (count) => `${count} 条建议`,
  presentCount: (count) => `${count} 位在线`,
  acceptAll: "全部接受",
  accept: "接受",
  reject: "拒绝",
  suggestionTrigger: (name, removed, inserted) => `${name} 建议：${removed}${inserted}`,
  suggestionTitle: (name) => `${name} 的建议`,
  changeReplace: (removed, inserted) => `将「${removed}」改为「${inserted}」`,
  changeDelete: (removed) => `删除「${removed}」`,
  changeInsert: (inserted) => `添加「${inserted}」`,
  pendingSuggestionsSr: (count, note) => `待处理建议 ${count} 条。${note ?? ""}`,
  commentTrigger: (name) => `${name} 的评论`,
  commentSuffixSr: "的评论",
  resolveComment: "解决评论",
  replyLabel: "回复评论",
  replyPlaceholder: "回复…",
  sendReply: "发送回复",
};

const costFormatter = new Intl.NumberFormat(undefined, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const defaultCursorCost = (amount: number) => `$${costFormatter.format(amount)}`;

const applyText = (block: DocBlock, change: DocSuggestion) => {
  const value = block.text ?? "";
  const end = change.at + (change.remove ?? 0);
  if (change.at < 0 || end < change.at || end > value.length) return;
  const text = value.slice(0, change.at) + (change.insert ?? "") + value.slice(end);
  return { ...block, text };
};

const replaceInDocument = (
  blocks: readonly DocBlock[],
  change: DocSuggestion,
): DocBlock[] | undefined => {
  for (const [index, block] of blocks.entries()) {
    if (block.id === change.block) {
      const updated = applyText(block, change);
      if (!updated) return;
      const next = blocks.slice();
      next[index] = updated;
      return next;
    }
    if (!block.rows) continue;
    for (const [rowIndex, row] of block.rows.entries()) {
      const cells = replaceInDocument(row, change);
      if (!cells) continue;
      const rows = block.rows.slice();
      rows[rowIndex] = cells;
      const next = blocks.slice();
      next[index] = { ...block, rows };
      return next;
    }
  }
};

const shiftEdits = (
  suggestions: readonly DocSuggestion[],
  change: DocSuggestion,
  end: number,
  delta: number,
) => {
  const pending: DocSuggestion[] = [];
  for (const item of suggestions) {
    if (item.id === change.id) continue;
    if (item.block !== change.block) pending.push(item);
    else if (item.at >= end) pending.push(delta ? { ...item, at: item.at + delta } : item);
    else if (item.at + (item.remove ?? 0) <= change.at) pending.push(item);
  }
  return pending;
};

// 偏移量只针对原文；与已替换片段交叉的建议不再有有效锚点。
export const acceptSuggestion = (
  blocks: readonly DocBlock[],
  suggestions: readonly DocSuggestion[],
  id: string,
) => {
  const change = suggestions.find((item) => item.id === id);
  const next = change && replaceInDocument(blocks, change);
  if (!change || !next) return { blocks: blocks.slice(), suggestions: suggestions.slice() };
  const end = change.at + (change.remove ?? 0);
  const delta = (change.insert?.length ?? 0) - (change.remove ?? 0);
  return { blocks: next, suggestions: shiftEdits(suggestions, change, end, delta) };
};
const usePositions = (data: AgentCursorsData) => {
  const { cursors, comments } = data;
  const page = useRef<HTMLDivElement>(null);
  const [positions, setPositions] = useState<ReturnType<typeof measureCursors>>();
  useLayoutEffect(() => {
    const node = page.current!;
    let frame: number;
    let active = true;
    const schedule = () => {
      if (!active) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() =>
        setPositions(measureCursors(node, cursors, comments ?? [])),
      );
    };
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(schedule) : null;
    observer?.observe(node);
    const mutations = new MutationObserver(schedule);
    mutations.observe(node, {
      subtree: true,
      attributes: true,
      childList: true,
      characterData: true,
      attributeFilter: ["aria-controls"],
    });
    window.addEventListener("resize", schedule);
    if (
      comments?.some((comment) =>
        Object.values(cursors).some((cursor) => cursor?.block === comment.id),
      )
    )
      window.addEventListener("scroll", schedule, true);
    document.fonts?.ready.then(schedule);
    schedule();
    return () => {
      active = false;
      cancelAnimationFrame(frame);
      observer?.disconnect();
      mutations.disconnect();
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", schedule, true);
    };
  }, [cursors, comments]);
  return { page, positions };
};

type PointerProps = {
  agent: CursorAgent;
  cursor: AgentCursor;
  spot: Placement;
  dim: boolean;
  formatCost: (amount: number) => string;
};

const CursorFlag = ({
  agent,
  cursor,
  formatCost,
}: Pick<PointerProps, "agent" | "cursor" | "formatCost">) => (
  <span className="absolute top-5 left-3.5 flex w-max max-w-44 flex-col gap-0.5 rounded-lg rounded-tl-sm bg-current px-2 py-1.5 text-[11px] leading-[14px] shadow-lg @max-[400px]:px-1.5 @max-[400px]:py-1">
    <span className="flex items-center justify-between gap-3 font-medium text-background">
      <span className="truncate">{agent.name}</span>
      {agent.cost !== undefined && (
        <span className="hidden rounded-sm bg-background/15 px-1 text-[10px] tabular-nums @min-[400px]:inline">
          {formatCost(agent.cost)}
        </span>
      )}
    </span>
    {cursor.doing && (
      <span className="hidden truncate text-background/90 @min-[400px]:inline">{cursor.doing}</span>
    )}
  </span>
);

const Pointer = ({ agent, cursor, spot, dim, formatCost }: PointerProps) => (
  <div
    aria-hidden="true"
    className={cn(
      "pointer-events-none absolute inset-0 text-foreground transition-opacity duration-(--ui-duration-normal) motion-reduce:transition-none",
      dim && "opacity-20",
    )}
    style={{ color: agent.color }}
  >
    {spot.boxes.map((box, i) => (
      <span
        key={i}
        className="absolute rounded-sm bg-current/15"
        style={{ left: box.x, top: box.y, width: box.width, height: box.height }}
      />
    ))}
    <div
      data-agent-pointer={agent.id}
      data-typing={cursor.typing || undefined}
      className="absolute top-0 left-0 origin-top-left"
      style={{ transform: "translate3d(" + spot.x + "px," + spot.y + "px,0)" }}
    >
      {cursor.typing && (
        <span
          data-caret=""
          className="absolute w-0.5 rounded-full bg-current"
          style={{ top: -spot.lineHeight * 0.6, height: spot.lineHeight }}
        />
      )}
      <MousePointer2
        className="absolute -top-0.5 -left-0.5 size-[22px] fill-current stroke-card drop-shadow-sm"
        strokeWidth={1.25}
      />
      <CursorFlag agent={agent} cursor={cursor} formatCost={formatCost} />
    </div>
  </div>
);

interface PageProps {
  data: AgentCursorsData;
  height?: number;
  following: string | null;
  formatCost: (amount: number) => string;
  onReply: AgentCursorsBaseProps["onReply"];
  onResolveComment: AgentCursorsBaseProps["onResolveComment"];
  labels: AgentCursorsLabels;
  children: React.ReactNode;
}

const CursorAnnotations = ({
  data,
  positions,
  following,
  formatCost,
  onReply,
  onResolveComment,
  labels,
}: Omit<PageProps, "height" | "children"> & {
  positions?: ReturnType<typeof measureCursors>;
}) => (
  <>
    {data.agents.map((agent) => {
      const cursor = Object.hasOwn(data.cursors, agent.id) ? data.cursors[agent.id] : null;
      const spot = positions?.placements.get(agent.id);
      if (!cursor || !spot) return null;
      return (
        <Pointer
          key={agent.id}
          agent={agent}
          cursor={cursor}
          spot={spot}
          dim={following !== null && following !== agent.id}
          formatCost={formatCost}
        />
      );
    })}
    {data.comments?.map((comment) => {
      const spot = positions?.pins.get(comment.id);
      if (!spot) return null;
      return (
        <div key={comment.id} className="absolute" style={{ left: spot.x, top: spot.y }}>
          <CommentPin
            comment={comment}
            agent={data.agents.find((a) => a.id === comment.agent)}
            onReply={onReply}
            onResolveComment={onResolveComment}
            labels={labels}
          />
        </div>
      );
    })}
  </>
);

const CursorPage = ({ height, children, ...rest }: PageProps) => {
  const { page, positions } = usePositions(rest.data);
  return (
    <div data-slot="agent-cursors-page" className="relative overflow-hidden" style={{ height }}>
      <div ref={page} className="relative isolate">
        {children}
        <CursorAnnotations {...rest} positions={positions} />
      </div>
      {height !== undefined && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-linear-to-t from-card to-transparent"
        />
      )}
    </div>
  );
};
const actionBtn =
  "m-0 box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-full border-0 py-0 font-sans text-xs font-medium whitespace-nowrap outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50";
const primaryBtn = `${actionBtn} bg-foreground text-background hover:bg-foreground/90`;
const iconBtn = `${primaryBtn} w-7 px-0`;

function SuggestionActions({
  onAccept,
  onReject,
  suggestion,
  labels,
}: {
  suggestion: DocSuggestion;
  onAccept: AgentCursorsBaseProps["onAccept"];
  onReject: AgentCursorsBaseProps["onReject"];
  labels: AgentCursorsLabels;
}) {
  if (!onReject && !onAccept) return null;
  return (
    <div className="flex flex-wrap justify-end gap-1.5">
      {onReject && (
        <Popover.Close
          onClick={() => onReject(suggestion)}
          className={`${actionBtn} bg-secondary px-3 text-secondary-foreground hover:bg-accent`}
        >
          <X aria-hidden="true" size={14} />
          {labels.reject}
        </Popover.Close>
      )}
      {onAccept && (
        <Popover.Close onClick={() => onAccept(suggestion)} className={`${primaryBtn} px-3`}>
          <Check aria-hidden="true" size={14} />
          {labels.accept}
        </Popover.Close>
      )}
    </div>
  );
}

const SuggestionDiff = ({
  suggestion,
  removed,
  insert,
  color,
}: {
  suggestion: DocSuggestion;
  removed: string;
  insert: string;
  color?: string;
}) => (
  <span style={{ color }}>
    {removed && (
      <del data-source={suggestion.at} className="bg-current/5 line-through opacity-70">
        {removed}
      </del>
    )}
    {insert && (
      <ins data-insert={suggestion.id} className="bg-current/10 underline underline-offset-4">
        {insert}
      </ins>
    )}
  </span>
);

const describeChange = (removed: string, insert: string, labels: AgentCursorsLabels) => {
  if (!removed) return labels.changeInsert(insert);
  return insert ? labels.changeReplace(removed, insert) : labels.changeDelete(removed);
};

interface SuggestionTextProps {
  suggestion: DocSuggestion;
  agent: CursorAgent | undefined;
  removed: string;
  onAccept: AgentCursorsBaseProps["onAccept"];
  onReject: AgentCursorsBaseProps["onReject"];
  labels: AgentCursorsLabels;
}

function SuggestionText(props: SuggestionTextProps) {
  const { suggestion, agent, removed, onAccept, onReject, labels } = props;
  const name = agent?.name ?? suggestion.agent;
  const insert = suggestion.insert ?? "";
  return (
    <AnnotationPopup
      label={labels.suggestionTrigger(name, removed, insert)}
      trigger={
        <SuggestionDiff
          suggestion={suggestion}
          removed={removed}
          insert={insert}
          color={agent?.color}
        />
      }
    >
      <Popover.Title className="m-0 flex items-center gap-2 text-sm font-semibold">
        <AnnotationFace agent={agent} name={name} />
        {labels.suggestionTitle(name)}
      </Popover.Title>
      <Popover.Description className="m-0 whitespace-pre-wrap">
        {describeChange(removed, insert, labels)}
      </Popover.Description>
      {suggestion.note && (
        <p className="m-0 text-xs leading-5 whitespace-pre-wrap text-muted-foreground">
          {suggestion.note}
        </p>
      )}
      <SuggestionActions
        suggestion={suggestion}
        onAccept={onAccept}
        onReject={onReject}
        labels={labels}
      />
    </AnnotationPopup>
  );
}

function ReplyField({
  comment,
  onReply,
  labels,
}: {
  comment: DocComment;
  onReply: NonNullable<AgentCursorsBaseProps["onReply"]>;
  labels: AgentCursorsLabels;
}) {
  const [draft, setDraft] = useState("");
  const reply = draft.trim();
  const send = () => {
    if (!reply) return;
    onReply(comment, reply);
    setDraft("");
  };
  return (
    <div className="flex items-center gap-1.5">
      <input
        aria-label={labels.replyLabel}
        placeholder={labels.replyPlaceholder}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
          event.preventDefault();
          send();
        }}
        className="m-0 box-border h-8 min-w-0 flex-1 appearance-none rounded-lg border border-solid border-border bg-background px-2.5 py-0 font-sans text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-solid focus-visible:outline-ring"
      />
      <button
        type="button"
        aria-label={labels.sendReply}
        className={iconBtn}
        disabled={!reply}
        onClick={send}
      >
        <ArrowUp aria-hidden="true" size={16} />
      </button>
    </div>
  );
}

function CommentPin({
  comment,
  agent,
  onResolveComment,
  onReply,
  labels,
}: {
  comment: DocComment;
  agent: CursorAgent | undefined;
  onResolveComment: AgentCursorsBaseProps["onResolveComment"];
  onReply: AgentCursorsBaseProps["onReply"];
  labels: AgentCursorsLabels;
}) {
  const name = agent?.name ?? comment.agent;
  return (
    <AnnotationPopup
      key={comment.open ? "auto" : "manual"}
      initiallyOpen={!!comment.open}
      pinId={comment.id}
      label={labels.commentTrigger(name)}
      trigger={<AnnotationFace agent={agent} name={name} />}
    >
      <div className="flex items-center justify-between gap-2">
        <Popover.Title className="m-0 flex items-center gap-2 text-sm font-semibold">
          <AnnotationFace agent={agent} name={name} />
          {name}
          <span className="sr-only">{labels.commentSuffixSr}</span>
        </Popover.Title>
        {onResolveComment && (
          <Popover.Close
            aria-label={labels.resolveComment}
            className={iconBtn}
            onClick={() => onResolveComment(comment)}
          >
            <Check aria-hidden="true" size={16} />
          </Popover.Close>
        )}
      </div>
      <Popover.Description data-comment-text={comment.id} className="m-0 whitespace-pre-wrap">
        {comment.text}
      </Popover.Description>
      {onReply && <ReplyField comment={comment} onReply={onReply} labels={labels} />}
    </AnnotationPopup>
  );
}
function nativeDivProps<TSource>(props: AgentCursorsProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    height: _height,
    tabs: _tabs,
    tab: _tab,
    defaultTab: _defaultTab,
    onTabChange: _onTabChange,
    following: _following,
    defaultFollowing: _defaultFollowing,
    onFollowingChange: _onFollowingChange,
    formatCost: _formatCost,
    labels: _labels,
    onAccept: _onAccept,
    onReject: _onReject,
    onAcceptAll: _onAcceptAll,
    onReply: _onReply,
    onResolveComment: _onResolveComment,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useCursorsControls(props: AgentCursorsBaseProps) {
  const [innerTab, setInnerTab] = useState(props.defaultTab ?? props.tabs?.[0]?.id);
  const [innerFollowing, setInnerFollowing] = useState<string | null>(
    props.defaultFollowing ?? null,
  );
  const activeTab = props.tab ?? innerTab;
  const activeFollowing = props.following === undefined ? innerFollowing : props.following;

  const selectTab = (id: string) => {
    if (props.tab === undefined) setInnerTab(id);
    props.onTabChange?.(id);
  };
  const toggleFollow = (id: string) => {
    const next = activeFollowing === id ? null : id;
    if (props.following === undefined) setInnerFollowing(next);
    props.onFollowingChange?.(next);
  };
  return { activeTab, activeFollowing, selectTab, toggleFollow };
}

interface CursorsBodyProps {
  props: AgentCursorsBaseProps;
  status: DataStatus;
  settled?: AgentCursorsData;
  activeTab?: string;
  activeFollowing: string | null;
  formatCost: (amount: number) => string;
  labels: AgentCursorsLabels;
}

const CursorsBody = ({
  props,
  status,
  settled,
  activeTab,
  activeFollowing,
  formatCost,
  labels,
}: CursorsBodyProps) => (
  <DataState
    status={status}
    error={props.error}
    onRetry={props.onRetry}
    loadingState={props.loadingState}
    emptyState={props.emptyState}
    errorState={props.errorState}
    labels={labels}
    skeletonRows={4}
  >
    {settled && (
      <CursorPage
        key={activeTab}
        data={settled}
        height={props.height}
        following={activeFollowing}
        formatCost={formatCost}
        onReply={props.onReply}
        onResolveComment={props.onResolveComment}
        labels={labels}
      >
        <CursorDocument
          agents={settled.agents}
          blocks={settled.blocks}
          suggestions={settled.suggestions}
          onAccept={props.onAccept}
          onReject={props.onReject}
          labels={labels}
        />
      </CursorPage>
    )}
  </DataState>
);

const pendingAnnouncement = (settled: AgentCursorsData | undefined, labels: AgentCursorsLabels) => {
  const suggestions = settled?.suggestions;
  const latest = suggestions?.at(-1);
  return latest ? labels.pendingSuggestionsSr(suggestions!.length, latest.note) : null;
};

export function AgentCursors<TSource = AgentCursorsData>(props: AgentCursorsProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data || data.blocks.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_CURSORS_LABELS, ...props.labels }),
    [props.labels],
  );
  const controls = useCursorsControls(props);
  const formatCost = props.formatCost ?? defaultCursorCost;
  const settled = status === "success" ? data : undefined;

  return (
    <div
      data-slot="agent-cursors"
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(agentCursorsVariants, props.className)}
      {...nativeDivProps(props)}
    >
      <ViewButtons
        tabs={props.tabs}
        activeTab={controls.activeTab}
        onSelectTab={controls.selectTab}
      />
      <div data-slot="agent-cursors-surface" className={cursorSurface}>
        <CursorHeader
          title={props.title ?? labels.untitled}
          data={settled}
          following={controls.activeFollowing}
          follow={controls.toggleFollow}
          formatCost={formatCost}
          onAcceptAll={props.onAcceptAll}
          labels={labels}
        />
        <CursorsBody
          props={props}
          status={status}
          settled={settled}
          activeTab={controls.activeTab}
          activeFollowing={controls.activeFollowing}
          formatCost={formatCost}
          labels={labels}
        />
        <output aria-live="polite" className="sr-only">
          {pendingAnnouncement(settled, labels)}
        </output>
      </div>
      <style>{cursorAnimations}</style>
    </div>
  );
}
