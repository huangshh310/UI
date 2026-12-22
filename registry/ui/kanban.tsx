// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Kanban：可组合看板。数据由使用者提供（data 受控、defaultData 非受控，可经 adapter 从自有接口数据转换），
 * 组件负责渲染列与卡片、拖放与键盘流转、整列重排、列底快速新建入口，以及加载 / 空 / 错误状态。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { GripVertical, Plus } from "lucide-react";
import {
  type ComponentProps,
  type DragEvent,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
  useMemo,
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

/** 默认文案：可经 labels 逐项覆盖 */
export const DEFAULT_KANBAN_LABELS: KanbanLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无看板列",
  board: "看板",
  addCard: "添加卡片",
  addCardIn: (column) => `在「${column}」添加卡片`,
  newCardPlaceholder: "输入标题后回车…",
  newCardTitle: (column) => `${column} 新卡片标题`,
  cancel: "取消",
  submitAdd: "添加",
  reorderColumn: (column) => `拖拽调整「${column}」列顺序`,
  card: (title) => `${title}（按左右方向键或拖拽切换列）`,
  emptyColumn: "暂无卡片",
  priority: { low: "低", medium: "中", high: "高", urgent: "加急" },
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

/** 看板数据模型：列配置与卡片列表，由使用者直接提供或经 adapter 从自有接口数据转换 */
export interface KanbanData {
  /** 列配置，按数组顺序从左到右排列 */
  columns: KanbanColumnItem[];
  /** 全部卡片，按 columnId 归入各列并保持数组内顺序 */
  items: KanbanCardItem[];
}

/** 列底快速新建提交的草稿 */
export interface KanbanAddPayload {
  columnId: string;
  title: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface KanbanLabels extends DataStateLabels {
  /** 未提供 aria-label 时看板地标的名称 */
  board: string;
  /** 快速新建按钮的可见文字 */
  addCard: string;
  /** 快速新建按钮的无障碍名称 */
  addCardIn: (column: string) => string;
  /** 新建输入框占位文字 */
  newCardPlaceholder: string;
  /** 新建输入框的无障碍名称 */
  newCardTitle: (column: string) => string;
  /** 取消新建 */
  cancel: string;
  /** 提交新建 */
  submitAdd: string;
  /** 列重排手柄的无障碍名称 */
  reorderColumn: (column: string) => string;
  /** 卡片的无障碍名称（含操作提示） */
  card: (title: string) => string;
  /** 列内没有卡片时的占位文字 */
  emptyColumn: string;
  /** 优先级徽章文字 */
  priority: Record<KanbanPriority, string>;
}

export interface KanbanBaseProps
  extends Omit<ComponentProps<"article">, "defaultValue">, DataStatusProps {
  /** 非受控的初始看板数据（未传 data 时生效） */
  defaultData?: KanbanData;
  /** 拖拽、键盘流转、列重排或新建后的完整看板数据；受控时据此写回 data */
  onDataChange?: (data: KanbanData) => void;
  /** 卡片跨列或同列重排时的结构化回调 */
  onMoveItem?: (payload: KanbanMovePayload) => void;
  /** 点击或按 Enter / 空格激活卡片时的回调 */
  onCardClick?: (card: KanbanCardItem) => void;
  /**
   * 列底快速新建提交时调用；提供时各列渲染「添加卡片」入口。
   * 返回新卡片时由组件插入对应列并经 onDataChange 回传；返回 void 时由使用者自行写入 data。
   */
  onAddItem?: (draft: KanbanAddPayload) => KanbanCardItem | void;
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
  /** 自定义卡片内容渲染器（用于分类标签卡、进度条卡、路线图投票卡等业务场景） */
  renderCard?: (card: KanbanCardItem) => ReactNode;
  /** 紧凑密度 */
  size?: "default" | "compact";
  /** 覆盖组件内部文案 */
  labels?: Partial<KanbanLabels>;
}

/** data 为受控看板数据（可经 adapter 转换）；与 defaultData 二选一 */
export type KanbanProps<TSource = KanbanData> = KanbanBaseProps &
  DataSourceProps<KanbanData, TSource>;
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
  priorityLabels,
}: {
  card: KanbanCardItem;
  badgeStyle: KanbanBadgeStyle;
  priorityLabels: KanbanLabels["priority"];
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
            {priorityLabels[card.priority]}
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
  labels: KanbanLabels;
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
        aria-label={p.labels.card(p.card.title)}
        draggable
        onClick={() => p.onCardClick?.(p.card)}
        onKeyDown={(ev) => handleCardKey(ev, p)}
        onDragStart={(ev) => p.onDragStartCard(p.card.id, ev)}
        onDragEnd={p.onDragEnd}
        onDragOver={(ev) => p.onDragOverCard(p.card.columnId, p.card.id, ev)}
        onDrop={(ev) => p.onDropCard(p.card.columnId, p.card.id, ev)}
        className={cn(
          "cursor-grab rounded-xl border bg-card text-card-foreground transition-colors active:cursor-grabbing focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
          p.compact ? "p-2.5" : "p-3",
          dragClass,
        )}
      >
        {p.renderCard ? (
          p.renderCard(p.card)
        ) : (
          <DefaultKanbanCardContent
            card={p.card}
            badgeStyle={p.badgeStyle}
            priorityLabels={p.labels.priority}
          />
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
function QuickAddTrigger({
  title,
  labels,
  onOpen,
}: {
  title: string;
  labels: KanbanLabels;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={labels.addCardIn(title)}
      onClick={onOpen}
      className="flex w-full items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <Plus className="size-3.5" aria-hidden="true" />
      <span>{labels.addCard}</span>
    </button>
  );
}

interface QuickAddProps {
  column: KanbanColumnItem;
  labels: KanbanLabels;
  onAdd: (columnId: string, title: string) => void;
}

function KanbanQuickAddForm({ column, labels, onAdd }: QuickAddProps) {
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
  if (!open) {
    return <QuickAddTrigger title={column.title} labels={labels} onOpen={() => setOpen(true)} />;
  }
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
        placeholder={labels.newCardPlaceholder}
        aria-label={labels.newCardTitle(column.title)}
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
          {labels.cancel}
        </button>
        <button
          type="submit"
          className="rounded-md bg-foreground px-2.5 py-1 text-xs font-medium text-background hover:bg-foreground/90"
        >
          {labels.submitAdd}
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
  reorderLabel: string;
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
              aria-label={p.reorderLabel}
              onDragStart={(ev) => p.onDragStartCol(p.column.id, ev)}
              onDragEnd={p.onDragEnd}
              className="inline-flex size-6 cursor-grab items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity hover:bg-muted hover:text-foreground focus-visible:opacity-100 focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring group-hover/col:opacity-100 active:cursor-grabbing"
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
  labels: KanbanLabels;
  renderCard?: (card: KanbanCardItem) => ReactNode;
  onMove: (cardId: string, toColumnId: string, beforeCardId?: string) => void;
  onCardClick?: (card: KanbanCardItem) => void;
  onAddCard?: (columnId: string, title: string) => void;
  onDragStartCard: (cardId: string, ev: DragEvent<HTMLElement>) => void;
  onDragStartCol: (colId: string, ev: DragEvent<HTMLElement>) => void;
  onDragEnd: () => void;
  onDragOverCol: (colId: string, ev: DragEvent<HTMLElement>) => void;
  onDragOverCard: (colId: string, cardId: string, ev: DragEvent<HTMLElement>) => void;
  onDropCol: (colId: string, ev: DragEvent<HTMLElement>) => void;
  onDropCard: (colId: string, beforeId: string, ev: DragEvent<HTMLElement>) => void;
  onDragLeaveCol: (ev: DragEvent<HTMLElement>) => void;
}

function KanbanLaneBody(p: KanbanLaneProps) {
  return (
    <div data-slot="kanban-column-body" className="flex flex-1 flex-col gap-2.5">
      {p.cards.length === 0 ? (
        <p
          data-slot="kanban-column-empty"
          className="m-0 rounded-lg border border-dashed border-border px-3 py-4 text-center text-xs text-muted-foreground"
        >
          {p.labels.emptyColumn}
        </p>
      ) : null}
      {p.cards.map((card) => (
        <KanbanCardView
          key={card.id}
          card={card}
          prevColumn={p.prevColumn}
          nextColumn={p.nextColumn}
          badgeStyle={p.badgeStyle}
          labels={p.labels}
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
  );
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
        reorderLabel={p.labels.reorderColumn(p.column.title)}
        onDragStartCol={p.onDragStartCol}
        onDragEnd={p.onDragEnd}
      />
      <KanbanLaneBody {...p} />
      {p.onAddCard ? (
        <KanbanQuickAddForm column={p.column} labels={p.labels} onAdd={p.onAddCard} />
      ) : null}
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
const EMPTY_BOARD: KanbanData = { columns: [], items: [] };

/** 看板交互：拖放状态与各列共用的回调 */
type KanbanActions = KanbanDragState &
  Pick<
    KanbanLaneProps,
    | "onMove"
    | "onAddCard"
    | "onDragStartCard"
    | "onDragStartCol"
    | "onDragEnd"
    | "onDragOverCol"
    | "onDragOverCard"
    | "onDropCol"
    | "onDropCard"
    | "onDragLeaveCol"
  >;

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeSectionProps<TSource>(props: KanbanProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    defaultData: _defaultData,
    onDataChange: _onDataChange,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    onMoveItem: _onMoveItem,
    onCardClick: _onCardClick,
    onAddItem: _onAddItem,
    variant: _variant,
    badgeStyle: _badgeStyle,
    showPlaceholder: _showPlaceholder,
    draggableColumns: _draggableColumns,
    countAlign: _countAlign,
    renderCard: _renderCard,
    size: _size,
    labels: _labels,
    className: _className,
    "aria-label": _ariaLabel,
    ...rest
  } = props;
  return rest;
}

/** 看板数据的受控 / 非受控合并：传入 data 即受控，变更只经 onDataChange 回传 */
function useBoard<TSource>(props: KanbanProps<TSource>) {
  const adapted = useAdaptedData(props);
  const [inner, setInner] = useState<KanbanData>(props.defaultData ?? EMPTY_BOARD);
  const controlled = props.data !== undefined;
  const board = controlled ? (adapted ?? EMPTY_BOARD) : inner;
  const commit = (next: KanbanData) => {
    if (!controlled) setInner(next);
    props.onDataChange?.(next);
  };
  return { board, commit };
}

function useKanbanActions(
  props: KanbanBaseProps,
  board: KanbanData,
  commit: (next: KanbanData) => void,
): KanbanActions {
  const handleMove = (cardId: string, toColId: string, beforeId?: string) => {
    const res = kbMoveCard(board.items, cardId, toColId, beforeId);
    if (!res) return;
    commit({ ...board, items: res.nextItems });
    props.onMoveItem?.(res.payload);
  };
  const handleReorderCol = (fromId: string, toId: string) => {
    const next = kbReorderColumns(board.columns, fromId, toId);
    if (next) commit({ ...board, columns: next });
  };
  const { onAddItem } = props;
  const handleAddCard = onAddItem
    ? (columnId: string, title: string) => {
        const created = onAddItem({ columnId, title });
        if (created) commit({ ...board, items: [...board.items, created] });
      }
    : undefined;
  return {
    onMove: handleMove,
    onAddCard: handleAddCard,
    ...useKanbanDragHandlers(handleMove, handleReorderCol),
  };
}

function gridColsClass(count: number) {
  if (count === 2) return "md:grid-cols-2";
  if (count === 4) return "md:grid-cols-2 lg:grid-cols-4";
  return "md:grid-cols-3";
}

interface KanbanLanesProps {
  props: KanbanBaseProps;
  board: KanbanData;
  labels: KanbanLabels;
  actions: KanbanActions;
}

function KanbanLanes({ props, board, labels, actions }: KanbanLanesProps) {
  const grouped = useMemo(() => kbGroupByColumn(board.columns, board.items), [board]);
  const cols = board.columns;
  const shared = {
    variant: props.variant ?? "default",
    badgeStyle: props.badgeStyle ?? "soft",
    showPlaceholder: props.showPlaceholder ?? true,
    draggableColumns: props.draggableColumns ?? true,
    countAlign: props.countAlign ?? "inline",
    size: props.size ?? "default",
    labels,
    renderCard: props.renderCard,
    onCardClick: props.onCardClick,
    onMove: actions.onMove,
    onAddCard: actions.onAddCard,
    draggingCardId: actions.draggingCardId,
    dropBeforeCardId: actions.dropBeforeCardId,
    onDragStartCard: actions.onDragStartCard,
    onDragStartCol: actions.onDragStartCol,
    onDragEnd: actions.onDragEnd,
    onDragOverCol: actions.onDragOverCol,
    onDragOverCard: actions.onDragOverCard,
    onDropCol: actions.onDropCol,
    onDropCard: actions.onDropCard,
    onDragLeaveCol: actions.onDragLeaveCol,
  } as const;
  return cols.map((column, index) => (
    <KanbanLane
      key={column.id}
      column={column}
      cards={grouped[column.id] ?? []}
      prevColumn={cols[index - 1]}
      nextColumn={cols[index + 1]}
      dragOver={actions.dragOverColumnId === column.id}
      draggingColumn={actions.draggingColumnId === column.id}
      {...shared}
    />
  ));
}

export function Kanban<TSource = KanbanData>(props: KanbanProps<TSource>) {
  const { board, commit } = useBoard(props);
  const actions = useKanbanActions(props, board, commit);
  const labels = useMemo(() => ({ ...DEFAULT_KANBAN_LABELS, ...props.labels }), [props.labels]);
  const status = resolveDataStatus(props.status, board.columns.length === 0);
  const variant = props.variant ?? "default";

  return (
    <article
      data-slot="kanban"
      data-variant={variant}
      data-status={status}
      aria-label={props["aria-label"] ?? labels.board}
      aria-busy={status === "loading" || undefined}
      className={cn(
        "grid w-full grid-cols-1 gap-3.5",
        status === "success" && gridColsClass(board.columns.length),
        variant === "frame" ? "items-stretch" : "items-start",
        props.className,
      )}
      {...nativeSectionProps(props)}
    >
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
      >
        <KanbanLanes props={props} board={board} labels={labels} actions={actions} />
      </DataState>
    </article>
  );
}
