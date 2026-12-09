// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { GripVertical, Plus } from "lucide-react";
import {
  type ComponentProps,
  type DragEvent,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
  useId,
  useRef,
  useState,
} from "react";

/**
 * 看板列容器变体：
 * - default：纯白（bg-card）自适应高度列，1px 极细边框，无重阴影；
 * - frame：柔灰（bg-muted/45）等高框架列槽，与纯白卡片形成清晰双层明度差。
 */
export const kanbanColumnVariants = cva(
  "group/col flex min-w-0 flex-col rounded-xl border transition-colors duration-(--ui-duration-fast)",
  {
    variants: {
      variant: {
        default: "bg-card border-border/80",
        frame: "bg-muted/45 border-border/75 dark:bg-muted/25",
      },
      size: {
        default: "p-3 gap-2.5",
        compact: "p-2.5 gap-2",
      },
      dragOver: {
        true: "border-ring/70 bg-muted/55 ring-1 ring-ring/25",
        false: "",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      dragOver: false,
    },
  },
);

export const kanbanDotToneMap: Record<KanbanColumnTone, string> = {
  neutral: "bg-muted-foreground",
  signal: "bg-signal",
  info: "bg-info",
  success: "bg-success",
  warning: "bg-warning",
};

export const kanbanPriorityLabelMap: Record<KanbanPriority, string> = {
  low: "低",
  medium: "中",
  high: "高",
  urgent: "加急",
};

export const kanbanPrioritySoftMap: Record<KanbanPriority, string> = {
  low: "bg-warning/14 text-warning dark:bg-warning/16",
  medium: "bg-muted text-foreground/85 dark:bg-muted/80",
  high: "bg-destructive/12 text-destructive dark:bg-destructive/15",
  urgent: "bg-destructive/14 text-destructive dark:bg-destructive/15",
};

export const kanbanPriorityOutlineMap: Record<KanbanPriority, string> = {
  low: "border border-warning/45 bg-background text-warning",
  medium: "border border-border bg-background text-foreground/85",
  high: "border border-destructive/45 bg-background text-destructive",
  urgent: "border border-destructive/55 bg-background text-destructive",
};

export function kbPriorityBadgeClass(priority: KanbanPriority, style: KanbanBadgeStyle): string {
  return style === "outline" ? kanbanPriorityOutlineMap[priority] : kanbanPrioritySoftMap[priority];
}

/** 校验头像地址白名单（仅允许站内相对路径或 http/https） */
export function kbSafeAvatarUrl(url?: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? trimmed : null;
  } catch {
    return null;
  }
}
export type KanbanPriority = "low" | "medium" | "high" | "urgent";

export type KanbanColumnTone = "neutral" | "signal" | "info" | "success" | "warning";

export type KanbanVariant = "default" | "frame";

export type KanbanBadgeStyle = "soft" | "outline";

export interface KanbanColumnItem {
  /** 列唯一标识 */
  id: string;
  /** 列标题 */
  title: string;
  /** 可选列副标题说明 */
  description?: string;
  /** 可选列头前导图标（如状态圆环图标） */
  icon?: ReactNode;
  /** 可选列标识色（用于状态圆点） */
  tone?: KanbanColumnTone;
  /** 是否在列头标题左侧显示状态色点 */
  showDot?: boolean;
  /** 可选在制上限（WIP Limit） */
  wipLimit?: number;
}

export interface KanbanCardItem {
  /** 卡片唯一标识 */
  id: string;
  /** 所属列 ID */
  columnId: string;
  /** 卡片标题 */
  title: string;
  /** 可选摘要说明 */
  summary?: string;
  /** 优先级标识 */
  priority?: KanbanPriority;
  /** 分类或标签列表 */
  tags?: string[];
  /** 负责人姓名 */
  assignee?: string;
  /** 可选负责人头像图片地址 */
  avatarUrl?: string;
  /** 可选日期或元信息文案（如 "2025年1月10日"） */
  meta?: string;
  /** 可选进度百分比（0 - 100） */
  progress?: number;
  /** 可选投票计数 */
  votes?: number;
}

export interface KanbanMovePayload {
  cardId: string;
  fromColumnId: string;
  toColumnId: string;
  toIndex: number;
}

export interface KanbanProps extends Omit<ComponentProps<"section">, "defaultValue"> {
  /** 列配置列表 */
  columns: KanbanColumnItem[];
  /** 列顺序变化回调（拖拽列头手柄重排整列时触发） */
  onColumnsChange?: (columns: KanbanColumnItem[]) => void;
  /** 受控卡片数组 */
  items?: KanbanCardItem[];
  /** 非受控初始卡片数组 */
  defaultItems?: KanbanCardItem[];
  /** 卡片数组变化回调（拖拽、键盘流转或新增后触发） */
  onItemsChange?: (items: KanbanCardItem[]) => void;
  /** 卡片跨列或同列重排时的结构化回调 */
  onMoveItem?: (payload: KanbanMovePayload) => void;
  /** 点击某张卡片时的回调 */
  onCardClick?: (card: KanbanCardItem) => void;
  /**
   * 看板容器视觉风格：
   * - "default"：纯白自适应高度列卡，紧贴卡片堆叠
   * - "frame"：柔灰等高框架列槽，与纯白卡片形成双层明度对比
   */
  variant?: KanbanVariant;
  /** 优先级徽章样式（默认 "soft" 柔和填充；可选 "outline" 1px 描边） */
  badgeStyle?: KanbanBadgeStyle;
  /** 拖拽卡片时是否在原位保留虚线占位槽（默认 true） */
  showPlaceholder?: boolean;
  /** 是否允许拖拽列头手柄重排整列（默认 true） */
  draggableColumns?: boolean;
  /** 列计数徽章位置："inline" 紧跟标题（默认）或 "end" 推至列头最右 */
  countAlign?: "inline" | "end";
  /** 是否允许在列底快速新建卡片 */
  allowQuickAdd?: boolean;
  /** 新增卡片时的回调 */
  onAddItem?: (card: KanbanCardItem) => void;
  /** 自定义卡片内容渲染器（用于分类标签卡、进度条卡、路线图投票卡等业务场景） */
  renderCard?: (card: KanbanCardItem) => ReactNode;
  /** 紧凑密度 */
  size?: "default" | "compact";
}
function KanbanCardFooterRow({ card }: { card: KanbanCardItem }) {
  const avatarSrc = kbSafeAvatarUrl(card.avatarUrl);
  const initial = card.assignee ? card.assignee.slice(0, 1) : null;
  if (!card.assignee && !card.meta) return null;
  return (
    <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
      <div className="flex min-w-0 items-center gap-1.5">
        {avatarSrc ? (
          <img
            src={avatarSrc}
            alt=""
            draggable={false}
            className="size-4.5 shrink-0 rounded-full object-cover"
          />
        ) : initial ? (
          <span className="inline-flex size-4.5 shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-medium text-foreground">
            {initial}
          </span>
        ) : null}
        {card.assignee ? <span className="truncate">{card.assignee}</span> : null}
      </div>
      {card.meta ? (
        <span className="shrink-0 font-mono text-[11px] tabular-nums">{card.meta}</span>
      ) : null}
    </div>
  );
}

function DefaultKanbanCardContent({
  card,
  badgeStyle,
}: {
  card: KanbanCardItem;
  badgeStyle: KanbanBadgeStyle;
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-foreground">
          {card.title}
        </span>
        {card.priority ? (
          <span
            className={cn(
              "inline-flex h-5 shrink-0 items-center rounded-md px-1.5 text-[11px] font-medium",
              kbPriorityBadgeClass(card.priority, badgeStyle),
            )}
          >
            {kanbanPriorityLabelMap[card.priority]}
          </span>
        ) : null}
      </div>
      <KanbanCardFooterRow card={card} />
    </div>
  );
}

interface KanbanCardViewProps {
  card: KanbanCardItem;
  prevColumn?: KanbanColumnItem;
  nextColumn?: KanbanColumnItem;
  badgeStyle: KanbanBadgeStyle;
  showPlaceholder: boolean;
  compact: boolean;
  dragging: boolean;
  dropBefore: boolean;
  renderCard?: (card: KanbanCardItem) => ReactNode;
  onMove: (cardId: string, toColumnId: string, beforeCardId?: string) => void;
  onCardClick?: (card: KanbanCardItem) => void;
  onDragStartCard: (cardId: string, event: DragEvent<HTMLElement>) => void;
  onDragEnd: () => void;
  onDragOverCard: (columnId: string, cardId: string, event: DragEvent<HTMLElement>) => void;
  onDropCard: (columnId: string, beforeCardId: string, event: DragEvent<HTMLElement>) => void;
}

function handleCardKey(ev: KeyboardEvent<HTMLElement>, p: KanbanCardViewProps) {
  if (ev.key === "ArrowLeft" && p.prevColumn) {
    ev.preventDefault();
    p.onMove(p.card.id, p.prevColumn.id);
  } else if (ev.key === "ArrowRight" && p.nextColumn) {
    ev.preventDefault();
    p.onMove(p.card.id, p.nextColumn.id);
  } else if ((ev.key === "Enter" || ev.key === " ") && p.onCardClick) {
    ev.preventDefault();
    p.onCardClick(p.card);
  }
}

function KanbanCardView(p: KanbanCardViewProps) {
  const dragClass =
    p.dragging && p.showPlaceholder
      ? "border-dashed border-border bg-muted/40 opacity-50"
      : p.dragging
        ? "border-border/80 opacity-40"
        : "border-border/80 hover:border-border";

  return (
    <div className="relative">
      {p.dropBefore ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-1.5 right-0 left-0 z-20 h-0.5 rounded-full bg-foreground/60"
        />
      ) : null}
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- 可拖拽且支持方向键跨列移动的看板卡片 */}
      <article
        data-slot="kanban-card"
        data-dragging={p.dragging || undefined}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- WCAG 2.1.1：卡片支持键盘聚焦与方向键流转
        tabIndex={0}
        aria-label={`${p.card.title}（按左右方向键或拖拽切换列）`}
        draggable
        onClick={() => p.onCardClick?.(p.card)}
        onKeyDown={(ev) => handleCardKey(ev, p)}
        onDragStart={(ev) => p.onDragStartCard(p.card.id, ev)}
        onDragEnd={p.onDragEnd}
        onDragOver={(ev) => p.onDragOverCard(p.card.columnId, p.card.id, ev)}
        onDrop={(ev) => p.onDropCard(p.card.columnId, p.card.id, ev)}
        className={cn(
          "cursor-grab rounded-xl border bg-card text-card-foreground transition-colors active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          p.compact ? "p-2.5" : "p-3",
          dragClass,
        )}
      >
        {p.renderCard ? (
          p.renderCard(p.card)
        ) : (
          <DefaultKanbanCardContent card={p.card} badgeStyle={p.badgeStyle} />
        )}
      </article>
    </div>
  );
}
type MoveCardFn = (cardId: string, toColumnId: string, beforeCardId?: string) => void;
type ReorderColFn = (fromColumnId: string, toColumnId: string) => void;

interface KanbanDragState {
  draggingCardId: string | null;
  draggingColumnId: string | null;
  dragOverColumnId: string | null;
  dropBeforeCardId: string | null;
}

const EMPTY_DRAG: KanbanDragState = {
  draggingCardId: null,
  draggingColumnId: null,
  dragOverColumnId: null,
  dropBeforeCardId: null,
};

function allowMove(ev: DragEvent<HTMLElement>, stop = false) {
  ev.preventDefault();
  if (stop) ev.stopPropagation();
  ev.dataTransfer.dropEffect = "move";
}

function beginTransfer(ev: DragEvent<HTMLElement>, id: string, stop = false) {
  if (stop) ev.stopPropagation();
  ev.dataTransfer.effectAllowed = "move";
  ev.dataTransfer.setData("text/plain", id);
}

function isLeavingContainer(ev: DragEvent<HTMLElement>): boolean {
  return !(ev.relatedTarget instanceof Node && ev.currentTarget.contains(ev.relatedTarget));
}

function useKanbanDragHandlers(onMoveCard: MoveCardFn, onReorderCol: ReorderColFn) {
  const [drag, setDrag] = useState<KanbanDragState>(EMPTY_DRAG);
  const refs = useRef<{ card: string | null; col: string | null }>({ card: null, col: null });

  const reset = () => {
    refs.current = { card: null, col: null };
    setDrag(EMPTY_DRAG);
  };

  const dropCard = (colId: string, ev: DragEvent<HTMLElement>, beforeId?: string) => {
    allowMove(ev, true);
    if (refs.current.col) {
      onReorderCol(refs.current.col, colId);
      return reset();
    }
    const cardId = refs.current.card ?? ev.dataTransfer.getData("text/plain");
    reset();
    if (cardId) onMoveCard(cardId, colId, beforeId);
  };

  return {
    ...drag,
    onDragStartCard: (id: string, ev: DragEvent<HTMLElement>) => {
      refs.current = { card: id, col: null };
      setDrag({ ...EMPTY_DRAG, draggingCardId: id });
      beginTransfer(ev, id, true);
    },
    onDragStartCol: (id: string, ev: DragEvent<HTMLElement>) => {
      refs.current = { card: null, col: id };
      setDrag({ ...EMPTY_DRAG, draggingColumnId: id });
      beginTransfer(ev, id);
    },
    onDragEnd: reset,
    onDragOverCol: (colId: string, ev: DragEvent<HTMLElement>) => {
      allowMove(ev);
      setDrag((p) => (p.dragOverColumnId === colId ? p : { ...p, dragOverColumnId: colId }));
    },
    onDragOverCard: (colId: string, cardId: string, ev: DragEvent<HTMLElement>) => {
      allowMove(ev, true);
      if (!refs.current.col)
        setDrag((p) => ({ ...p, dragOverColumnId: colId, dropBeforeCardId: cardId }));
    },
    onDropCol: (colId: string, ev: DragEvent<HTMLElement>) => dropCard(colId, ev),
    onDropCard: (colId: string, beforeId: string, ev: DragEvent<HTMLElement>) =>
      dropCard(colId, ev, beforeId),
    onDragLeaveCol: (ev: DragEvent<HTMLElement>) => {
      if (isLeavingContainer(ev))
        setDrag((p) => ({ ...p, dragOverColumnId: null, dropBeforeCardId: null }));
    },
  };
}
function QuickAddTrigger({ title, onOpen }: { title: string; onOpen: () => void }) {
  return (
    <button
      type="button"
      aria-label={`在「${title}」添加卡片`}
      onClick={onOpen}
      className="flex w-full items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Plus className="size-3.5" aria-hidden="true" />
      <span>添加卡片</span>
    </button>
  );
}

interface QuickAddProps {
  column: KanbanColumnItem;
  onAdd: (columnId: string, title: string) => void;
}

function KanbanQuickAddForm({ column, onAdd }: QuickAddProps) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onAdd(column.id, trimmed);
    setTitle("");
    setOpen(false);
  };
  if (!open) return <QuickAddTrigger title={column.title} onOpen={() => setOpen(true)} />;
  return (
    <form
      onSubmit={submit}
      className="flex flex-col gap-2 rounded-xl border border-border bg-card p-2.5"
    >
      <input
        type="text"
        value={title}
        onChange={(ev) => setTitle(ev.target.value)}
        onKeyDown={(ev) => ev.key === "Escape" && setOpen(false)}
        placeholder="输入标题后回车…"
        aria-label={`${column.title} 新卡片标题`}
        // oxlint-disable-next-line jsx-a11y/no-autofocus -- 展开新建输入时自动聚焦
        autoFocus
        className="w-full bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
      />
      <div className="flex items-center justify-end gap-1.5">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-md px-2 py-1 text-xs text-muted-foreground hover:text-foreground"
        >
          取消
        </button>
        <button
          type="submit"
          className="rounded-md bg-foreground px-2.5 py-1 text-xs font-medium text-background hover:bg-foreground/90"
        >
          添加
        </button>
      </div>
    </form>
  );
}

function ColumnLeadingGlyph({ column }: { column: KanbanColumnItem }) {
  if (column.icon) {
    return (
      <span className="inline-flex shrink-0 text-muted-foreground" aria-hidden="true">
        {column.icon}
      </span>
    );
  }
  if (column.showDot) {
    return (
      <span
        aria-hidden="true"
        className={cn("size-2 shrink-0 rounded-full", kanbanDotToneMap[column.tone ?? "neutral"])}
      />
    );
  }
  return null;
}

function ColumnCountBadge({ column, count }: { column: KanbanColumnItem; count: number }) {
  const overLimit = column.wipLimit !== undefined && count > column.wipLimit;
  return (
    <span
      className={cn(
        "inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-md border px-1.5 font-mono text-[11px] font-medium tabular-nums",
        overLimit
          ? "border-warning/50 bg-warning/14 text-warning"
          : "border-border/80 bg-background text-muted-foreground",
      )}
    >
      {column.wipLimit !== undefined ? `${count}/${column.wipLimit}` : count}
    </span>
  );
}

interface LaneHeaderProps {
  column: KanbanColumnItem;
  count: number;
  countAlign: "inline" | "end";
  draggableColumns: boolean;
  onDragStartCol: (colId: string, ev: DragEvent<HTMLElement>) => void;
  onDragEnd: () => void;
}

function KanbanColumnHeader(p: LaneHeaderProps) {
  return (
    <header className="flex flex-col gap-0.5 px-0.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <ColumnLeadingGlyph column={p.column} />
          <p className="truncate text-sm font-semibold text-foreground">{p.column.title}</p>
          {p.countAlign === "inline" ? (
            <ColumnCountBadge column={p.column} count={p.count} />
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {p.countAlign === "end" ? <ColumnCountBadge column={p.column} count={p.count} /> : null}
          {p.draggableColumns ? (
            <button
              type="button"
              draggable
              aria-label={`拖拽调整「${p.column.title}」列顺序`}
              onDragStart={(ev) => p.onDragStartCol(p.column.id, ev)}
              onDragEnd={p.onDragEnd}
              className="inline-flex size-6 cursor-grab items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity hover:bg-muted hover:text-foreground focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring group-hover/col:opacity-100 active:cursor-grabbing"
            >
              <GripVertical className="size-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>
      {p.column.description ? (
        <p className="text-xs text-muted-foreground">{p.column.description}</p>
      ) : null}
    </header>
  );
}

interface KanbanLaneProps {
  column: KanbanColumnItem;
  cards: KanbanCardItem[];
  prevColumn?: KanbanColumnItem;
  nextColumn?: KanbanColumnItem;
  variant: KanbanVariant;
  badgeStyle: KanbanBadgeStyle;
  showPlaceholder: boolean;
  draggableColumns: boolean;
  countAlign: "inline" | "end";
  size: "default" | "compact";
  dragOver: boolean;
  draggingColumn: boolean;
  draggingCardId: string | null;
  dropBeforeCardId: string | null;
  allowQuickAdd: boolean;
  renderCard?: (card: KanbanCardItem) => ReactNode;
  onMove: (cardId: string, toColumnId: string, beforeCardId?: string) => void;
  onCardClick?: (card: KanbanCardItem) => void;
  onAddCard: (columnId: string, title: string) => void;
  onDragStartCard: (cardId: string, ev: DragEvent<HTMLElement>) => void;
  onDragStartCol: (colId: string, ev: DragEvent<HTMLElement>) => void;
  onDragEnd: () => void;
  onDragOverCol: (colId: string, ev: DragEvent<HTMLElement>) => void;
  onDragOverCard: (colId: string, cardId: string, ev: DragEvent<HTMLElement>) => void;
  onDropCol: (colId: string, ev: DragEvent<HTMLElement>) => void;
  onDropCard: (colId: string, beforeId: string, ev: DragEvent<HTMLElement>) => void;
  onDragLeaveCol: (ev: DragEvent<HTMLElement>) => void;
}

function KanbanLane(p: KanbanLaneProps) {
  return (
    <div
      data-slot="kanban-column"
      data-column-id={p.column.id}
      onDragOver={(ev) => p.onDragOverCol(p.column.id, ev)}
      onDrop={(ev) => p.onDropCol(p.column.id, ev)}
      onDragLeave={p.onDragLeaveCol}
      className={cn(
        kanbanColumnVariants({ variant: p.variant, size: p.size, dragOver: p.dragOver }),
        p.draggingColumn && "opacity-55",
      )}
    >
      <KanbanColumnHeader
        column={p.column}
        count={p.cards.length}
        countAlign={p.countAlign}
        draggableColumns={p.draggableColumns}
        onDragStartCol={p.onDragStartCol}
        onDragEnd={p.onDragEnd}
      />
      <div className="flex flex-1 flex-col gap-2.5">
        {p.cards.map((card) => (
          <KanbanCardView
            key={card.id}
            card={card}
            prevColumn={p.prevColumn}
            nextColumn={p.nextColumn}
            badgeStyle={p.badgeStyle}
            showPlaceholder={p.showPlaceholder}
            compact={p.size === "compact"}
            dragging={p.draggingCardId === card.id}
            dropBefore={p.dropBeforeCardId === card.id}
            renderCard={p.renderCard}
            onMove={p.onMove}
            onCardClick={p.onCardClick}
            onDragStartCard={p.onDragStartCard}
            onDragEnd={p.onDragEnd}
            onDragOverCard={p.onDragOverCard}
            onDropCard={p.onDropCard}
          />
        ))}
      </div>
      {p.allowQuickAdd ? <KanbanQuickAddForm column={p.column} onAdd={p.onAddCard} /> : null}
    </div>
  );
}
/** 将卡片按列 ID 分组，保持列内原有顺序 */
function kbGroupByColumn(
  columns: KanbanColumnItem[],
  items: KanbanCardItem[],
): Record<string, KanbanCardItem[]> {
  const map: Record<string, KanbanCardItem[]> = Object.create(null);
  for (const col of columns) {
    map[col.id] = [];
  }
  for (const item of items) {
    if (Object.hasOwn(map, item.columnId)) {
      map[item.columnId]!.push(item);
    }
  }
  return map;
}

/** 将指定卡片移动至目标列的精确位置（支持同列重排与跨列任意方向插入） */
function kbMoveCard(
  items: KanbanCardItem[],
  cardId: string,
  toColumnId: string,
  beforeCardId?: string,
): { nextItems: KanbanCardItem[]; payload: KanbanMovePayload } | null {
  const index = items.findIndex((item) => item.id === cardId);
  if (index < 0) return null;
  if (beforeCardId && beforeCardId === cardId) return null;

  const current = items[index]!;
  const updated: KanbanCardItem = { ...current, columnId: toColumnId };
  const remaining = items.filter((item) => item.id !== cardId);

  let insertPos = remaining.length;
  if (beforeCardId) {
    const targetIdx = remaining.findIndex(
      (item) => item.id === beforeCardId && item.columnId === toColumnId,
    );
    if (targetIdx >= 0) insertPos = targetIdx;
  }

  const nextItems = [...remaining.slice(0, insertPos), updated, ...remaining.slice(insertPos)];
  const sameOrder =
    current.columnId === toColumnId && nextItems.every((item, i) => item.id === items[i]?.id);
  if (sameOrder) return null;

  const colItems = nextItems.filter((item) => item.columnId === toColumnId);
  const toIndex = colItems.findIndex((item) => item.id === cardId);
  return {
    nextItems,
    payload: { cardId, fromColumnId: current.columnId, toColumnId, toIndex },
  };
}

/** 拖拽列头重排整列顺序 */
function kbReorderColumns(
  columns: KanbanColumnItem[],
  fromId: string,
  toId: string,
): KanbanColumnItem[] | null {
  if (fromId === toId) return null;
  const fromIdx = columns.findIndex((c) => c.id === fromId);
  const toIdx = columns.findIndex((c) => c.id === toId);
  if (fromIdx < 0 || toIdx < 0) return null;
  const next = [...columns];
  const [moved] = next.splice(fromIdx, 1);
  if (!moved) return null;
  next.splice(toIdx, 0, moved);
  return next;
}
function splitKanbanProps(props: KanbanProps) {
  const {
    columns: _c,
    onColumnsChange: _oc,
    items: _i,
    defaultItems: _di,
    onItemsChange: _oi,
    onMoveItem: _om,
    onCardClick: _ocl,
    variant = "default",
    badgeStyle = "soft",
    showPlaceholder = true,
    draggableColumns = true,
    countAlign = "inline",
    allowQuickAdd = false,
    onAddItem: _oa,
    renderCard: _rc,
    size = "default",
    className,
    "aria-label": ariaLabel,
    ...rest
  } = props;
  return {
    variant,
    badgeStyle,
    showPlaceholder,
    draggableColumns,
    countAlign,
    allowQuickAdd,
    size,
    className,
    ariaLabel,
    rest,
  };
}

function useKanbanState(props: KanbanProps) {
  const [internalItems, setInternalItems] = useState<KanbanCardItem[]>(props.defaultItems ?? []);
  const [internalCols, setInternalCols] = useState<KanbanColumnItem[]>(props.columns);
  const addSeqRef = useRef(0);

  const items = props.items ?? internalItems;
  const cols = props.onColumnsChange ? props.columns : internalCols;

  const commitItems = (next: KanbanCardItem[]) => {
    if (props.items === undefined) setInternalItems(next);
    props.onItemsChange?.(next);
  };
  const handleMove = (cardId: string, toColId: string, beforeId?: string) => {
    const res = kbMoveCard(items, cardId, toColId, beforeId);
    if (!res) return;
    commitItems(res.nextItems);
    props.onMoveItem?.(res.payload);
  };
  const handleReorderCol = (fromId: string, toId: string) => {
    const next = kbReorderColumns(cols, fromId, toId);
    if (!next) return;
    if (props.onColumnsChange) props.onColumnsChange(next);
    else setInternalCols(next);
  };
  const handleAddCard = (columnId: string, title: string) => {
    addSeqRef.current += 1;
    const created: KanbanCardItem = {
      id: `kb-${columnId}-${addSeqRef.current}`,
      columnId,
      title,
      priority: "medium",
    };
    commitItems([...items, created]);
    props.onAddItem?.(created);
  };
  return {
    items,
    cols,
    handleMove,
    handleAddCard,
    ...useKanbanDragHandlers(handleMove, handleReorderCol),
  };
}

function buildLaneSharedProps(
  props: KanbanProps,
  cfg: ReturnType<typeof splitKanbanProps>,
  state: ReturnType<typeof useKanbanState>,
) {
  return {
    variant: cfg.variant,
    badgeStyle: cfg.badgeStyle,
    showPlaceholder: cfg.showPlaceholder,
    draggableColumns: cfg.draggableColumns,
    countAlign: cfg.countAlign,
    size: cfg.size,
    draggingCardId: state.draggingCardId,
    dropBeforeCardId: state.dropBeforeCardId,
    allowQuickAdd: cfg.allowQuickAdd,
    renderCard: props.renderCard,
    onMove: state.handleMove,
    onCardClick: props.onCardClick,
    onAddCard: state.handleAddCard,
    onDragStartCard: state.onDragStartCard,
    onDragStartCol: state.onDragStartCol,
    onDragEnd: state.onDragEnd,
    onDragOverCol: state.onDragOverCol,
    onDragOverCard: state.onDragOverCard,
    onDropCol: state.onDropCol,
    onDropCard: state.onDropCard,
    onDragLeaveCol: state.onDragLeaveCol,
  };
}

export function Kanban(props: KanbanProps) {
  const cfg = splitKanbanProps(props);
  const landmarkId = useId();
  const state = useKanbanState(props);
  const grouped = kbGroupByColumn(state.cols, state.items);
  const shared = buildLaneSharedProps(props, cfg, state);
  const gridColsClass =
    state.cols.length === 2
      ? "md:grid-cols-2"
      : state.cols.length === 4
        ? "md:grid-cols-2 lg:grid-cols-4"
        : "md:grid-cols-3";

  return (
    <section
      data-slot="kanban"
      data-variant={cfg.variant}
      aria-label={cfg.ariaLabel ?? `看板 ${landmarkId}`}
      className={cn(
        "grid w-full grid-cols-1 gap-3.5",
        gridColsClass,
        cfg.variant === "frame" ? "items-stretch" : "items-start",
        cfg.className,
      )}
      {...cfg.rest}
    >
      {state.cols.map((column, index) => (
        <KanbanLane
          key={column.id}
          column={column}
          cards={grouped[column.id] ?? []}
          prevColumn={state.cols[index - 1]}
          nextColumn={state.cols[index + 1]}
          dragOver={state.dragOverColumnId === column.id}
          draggingColumn={state.draggingColumnId === column.id}
          {...shared}
        />
      ))}
    </section>
  );
}
