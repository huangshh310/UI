// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Cascader：层级数据的分层选择器。
 * 下钻、多列、原地展开树三种布局；单选路径回显、多选芯片、级联勾选、
 * 异步层级加载、深度搜索、虚拟化长列表与页脚命令区。
 * 交互底座是 Base UI 的 Combobox：焦点永留搜索框，行高亮走 aria-activedescendant。
 */

import { cn } from "@/lib/utils";
import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { type VirtualItem, useVirtualizer } from "@tanstack/react-virtual";
import { cva } from "class-variance-authority";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Minus,
  RotateCw,
  Search,
  X,
} from "lucide-react";
import {
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

/** 触发器外框：单选按钮与多选芯片盒共用 */
export const cascaderControlVariants = cva(
  "group relative flex w-full items-center gap-1.5 border border-solid font-sans transition-[border-color,box-shadow,background-color] duration-(--ui-duration-fast) data-disabled:pointer-events-none data-disabled:opacity-50 focus-within:border-ring focus-within:ring-1 focus-within:ring-ring focus-within:ring-inset",
  {
    variants: {
      variant: {
        default:
          "border-input bg-card shadow-2xs hover:border-foreground/22 dark:hover:border-white/22",
        filled:
          "border-transparent bg-secondary/75 hover:bg-secondary focus-within:bg-card dark:bg-white/7 dark:hover:bg-white/11",
        elevated:
          "border-border/85 bg-card shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] hover:border-foreground/20 dark:border-white/12 dark:shadow-[0_4px_16px_-4px_rgba(0,0,0,0.5)]",
      },
      size: {
        sm: "min-h-8 px-2.5 py-1 text-xs",
        md: "min-h-9.5 px-3 py-1.5 text-sm",
        lg: "min-h-11 px-3.5 py-2 text-sm",
      },
      radius: {
        md: "rounded-lg",
        lg: "rounded-xl",
        pill: "rounded-full",
      },
      invalid: {
        true: "border-destructive hover:border-destructive focus-within:border-destructive focus-within:ring-destructive dark:border-destructive dark:hover:border-destructive",
        false: "",
      },
    },
    defaultVariants: { variant: "default", size: "md", radius: "md", invalid: false },
  },
);

/** 弹出层：磨砂弹性面板。不钳制宽度到锚点——级联面板经常比触发器宽，多列模式更宽 */
export const cascaderPopupVariants = cva(
  "min-w-(--anchor-width) origin-(--transform-origin) overflow-hidden border border-solid border-border/80 bg-popover/96 text-popover-foreground backdrop-blur-xl shadow-[0_10px_30px_-8px_rgba(0,0,0,0.12),0_2px_6px_-1px_rgba(0,0,0,0.04)] outline-none transition-[transform,opacity] duration-(--ui-duration-normal) ease-[cubic-bezier(0.34,1.56,0.64,1)] data-starting-style:-translate-y-1 data-starting-style:scale-[0.97] data-starting-style:opacity-0 data-ending-style:-translate-y-0.5 data-ending-style:scale-[0.98] data-ending-style:opacity-0 dark:border-white/10 dark:bg-popover/95 dark:shadow-[0_18px_40px_-10px_rgba(0,0,0,0.65)]",
  {
    variants: {
      radius: { md: "rounded-xl", lg: "rounded-2xl", pill: "rounded-2xl" },
    },
    defaultVariants: { radius: "md" },
  },
);

/** 嵌入面板（inline）：无浮动层时的静态容器 */
export const cascaderInlineVariants = cva(
  "overflow-hidden border border-solid border-border/80 bg-popover text-popover-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:border-white/10",
  {
    variants: {
      radius: { md: "rounded-xl", lg: "rounded-2xl", pill: "rounded-2xl" },
    },
    defaultVariants: { radius: "md" },
  },
);

/** 选项行：drill 与 columns 活动列用 role=option，tree 行覆写 role=treeitem */
export const cascaderRowVariants = cva(
  "group/row flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-lg px-2.5 py-1.5 font-sans text-sm text-foreground outline-none select-none transition-colors duration-(--ui-duration-instant) data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-45",
);

/** 多列模式回放列里的行：普通 button，不在 listbox 内 */
export const cascaderTrailRowVariants = cva(
  "group/trail flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-lg px-2.5 py-1.5 text-left font-sans text-sm text-foreground outline-none select-none transition-colors duration-(--ui-duration-instant) hover:bg-accent hover:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-45",
);

/** 面包屑分段按钮 */
export const cascaderCrumbVariants = cva(
  "inline-flex max-w-32 cursor-pointer items-center rounded border-0 bg-transparent p-0 text-xs font-medium text-muted-foreground transition-colors duration-(--ui-duration-instant) hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring",
);

/** 页脚命令行 */
export const cascaderActionVariants = cva(
  "flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm text-foreground outline-none transition-colors duration-(--ui-duration-instant) hover:bg-accent focus-visible:bg-accent data-disabled:pointer-events-none data-disabled:opacity-45",
);

/** 状态圆点：全部走 --ui-* 语义 token，Registry 消费方主题可接管 */
export const cascaderDotVariants = cva("size-1.5 shrink-0 rounded-full", {
  variants: {
    dot: {
      signal: "bg-signal",
      success: "bg-success",
      warning: "bg-warning",
      destructive: "bg-destructive",
      muted: "bg-muted-foreground/55",
    },
  },
});

/** 多选芯片 */
export const cascaderChipVariants = cva(
  "inline-flex max-w-44 items-center gap-1 rounded-md border border-solid border-border/80 bg-secondary/75 py-0.5 pr-1 pl-1.5 text-xs leading-4 font-medium text-foreground dark:border-white/10 dark:bg-white/8",
);

/** 列表容器的高度上限：inline 没有定位器变量，回退到 24rem */
export const CASCADER_LIST_HEIGHT_CLASS = "max-h-[min(100vh,var(--cascader-max-height,15rem))]";

/** 触发器内的操作小按钮（清除、展开） */
export const CASCADER_ACTION_BTN_CLASS =
  "inline-flex size-5.5 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring";
/** 树中的一个节点。嵌套（children）与扁平邻接（getParent）两种输入形状共用。 */
export interface CascaderNode<T = unknown> {
  /** 全树唯一的稳定 id，也是提交后的选中值；重复 value 会静默丢弃后出现的行 */
  value: string;
  label: string;
  /** 行首图标或头像微件 */
  icon?: ReactNode;
  /** 第二行补充说明 */
  description?: string;
  /** 行尾紧凑附加文本（例如计数或编码） */
  badge?: string;
  /** 行首状态圆点颜色 */
  dot?: CascaderDot;
  /** 列出但不可选中或展开；挂在分支上时整个子树都不可选 */
  disabled?: boolean;
  /** 先于加载声明这是一个分支；异步节点没有它会被当作叶子 */
  hasChildren?: boolean;
  /** 行尾计数。默认取已知子节点数，异步节点可显式覆盖 */
  count?: number;
  /** 额外的搜索命中词 */
  keywords?: string[];
  /** 消费者自承载的数据载荷，selectable 谓词与 renderLabel 可读取 */
  data?: T;
  children?: CascaderNode<T>[];
}

export type CascaderDot = "signal" | "success" | "warning" | "destructive" | "muted";

/** 面板布局模式：下钻替换层级、Miller 多列并排、原地展开树 */
export type CascaderMode = "drill" | "columns" | "tree";

/** 搜索范围：仅当前层级、当前位置之下的整棵子树、或整棵树 */
export type CascaderSearchScope = "level" | "deep" | "global";

/** 哪些节点可以被提交为选中值：仅叶子、任意层级、或自定义谓词 */
export type CascaderSelectable<T = unknown> = "leaf" | "any" | ((node: CascaderNode<T>) => boolean);

export type CascaderCollapse = "middle" | "start" | "none";

export type CascaderValueDisplay = "path" | "leaf" | "count";

export type CascaderChangeReason = "select" | "deselect" | "clear";

/** onValueChange 的第二参数：已解析的节点与路径，免去使用方二次查找 */
export interface CascaderChangeDetails<T = unknown> {
  /** 被提交或切换的节点；清空选择时为 null */
  node: CascaderNode<T> | null;
  /** node 的祖先链，根在前、node 在后 */
  path: CascaderNode<T>[];
  /** 当前全部选中节点 */
  nodes: CascaderNode<T>[];
  reason: CascaderChangeReason;
}

/** 一条页脚命令。刻意与 CascaderNode 不同构，命令永远不会进入候选环、过滤或选中集 */
export interface CascaderActionItem {
  /** 稳定 key。缺省时回退到字符串 label，再回退到下标 */
  value?: string;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  /** items 存在时忽略——该行改为打开侧边子菜单 */
  onSelect?: () => void;
  /** 把该行变为子菜单触发器。刻意只支持一层 */
  items?: CascaderActionItem[];
  /** 连续的同名单元会归并到同一个分组标题下 */
  group?: string;
}

/** 交给 getChildren 与 resolvePath 的上下文 */
export interface CascaderLoadContext {
  /** 请求被取代、组件卸载或弹层关闭时中止 */
  signal: AbortSignal;
  /** 下一页游标，首页为空 */
  cursor?: string;
  reason?: "level" | "more" | "retry";
}

/** getChildren 的返回值；直接返回数组也可接受 */
export interface CascaderLoadResult<T = unknown> {
  items: CascaderNode<T>[];
  nextCursor?: string;
  /** 缺省时按是否给出 nextCursor 推断 */
  hasMore?: boolean;
}

/** 归一化后的树索引：按 items 身份建一次，各模式共享 */
export interface CascaderIndex<T = unknown> {
  byValue: Map<string, CascaderNode<T>>;
  /** 以父节点 value 为键的子节点表；根层挂在 ROOT_KEY 下 */
  childrenOf: Map<string, CascaderNode<T>[]>;
  parentOf: Map<string, string | null>;
  depthOf: Map<string, number>;
  roots: CascaderNode<T>[];
  /** 深度优先稳定序的全部节点，深度搜索使用 */
  all: CascaderNode<T>[];
}

/** 树模式铺平后的一行 */
export interface CascaderFlatNode<T = unknown> {
  node: CascaderNode<T>;
  depth: number;
  branch: boolean;
  expanded: boolean;
  setSize: number;
  posInSet: number;
}

/** 折叠后的一段路径渲染单元 */
export type CascaderPathSegment<T = unknown> =
  { type: "node"; node: CascaderNode<T> } | { type: "ellipsis"; hidden: CascaderNode<T>[] };

/**
 * 全部面向用户的文案，组件不硬编码任何字符串。
 * 以 Announcement 结尾的键只出现在实时播报区，不渲染在屏幕上。
 */
export interface CascaderLabels {
  /** parentLabel 在根层与全局搜索时为空 */
  search: string | ((parentLabel?: string) => string);
  back: string;
  /** 某层第一页的加载文案；loadingMore 是后续页，loadMore 是空闲时的分页行 */
  loading: string;
  loadingMore: string;
  loadMore: string;
  error: string;
  retry: string;
  empty: string;
  /** 没有 placeholder 属性时触发器的占位文案 */
  placeholder: string;
  /** display="count" 时触发器的渲染 */
  selectedCount: (count: number) => string;
  /** chips=false 多选回显的并列分隔符 */
  listSeparator: string;
  breadcrumbLabel: string;
  chipsLabel: string;
  removeChip: (label: string) => string;
  /** 路径段之间的分隔符；并非所有语言都写成斜杠 */
  pathSeparator: string;
  /** 没有父节点可冠名时根层的名字 */
  rootLevel: string;
  itemCount: (count: number) => string;
  /** 追加在分支行无障碍名之后：它会打开另一层列表 */
  branchAffordance: string;
  /** 多列回放行是普通按钮，不能携带 aria-selected，选中态写进名字 */
  selectedState: string;
  partiallySelectedState: string;
  columnsLabel: string;
  actionsLabel: string;
  panelLabel: string;
  clearLabel: string;
  /** 按模式与书写方向各读一次：层级键在 RTL 下镜像 */
  keyboardHint: (mode: CascaderMode, dir: "ltr" | "rtl") => string;
  rootAnnouncement: (count: number) => string;
  levelAnnouncement: (parentLabel: string, depth: number, count: number) => string;
  expandedAnnouncement: (label: string, count: number) => string;
  collapsedAnnouncement: (label: string) => string;
  resultsAnnouncement: (count: number) => string;
  maxReachedAnnouncement: (max: number) => string;
  /** count 是被连带扫入或移出的后代数；selecting 为方向 */
  cascadeAnnouncement: (label: string, count: number, selecting: boolean) => string;
}

interface CascaderBaseProps<T = unknown> {
  /** 层级数据。getParent 存在时按扁平邻接表解读 */
  items: CascaderNode<T>[];
  /** 扁平邻接数据中取父指针的函数（例如数据库直接返回的行） */
  getParent?: (node: CascaderNode<T>) => string | null | undefined;
  /** 面板布局模式，默认 drill */
  mode?: CascaderMode;
  /** 不使用浮动弹层、就地嵌入面板 */
  inline?: boolean;
  /** 哪些节点可提交，默认仅叶子 */
  selectable?: CascaderSelectable<T>;
  /** 触发器回显方式，默认 path */
  display?: CascaderValueDisplay;
  /** 路径折叠前最多可见的段数，默认 3 */
  maxSegments?: number;
  /** 路径折叠位置，默认 middle */
  collapse?: CascaderCollapse;
  /** 是否在面板内提供搜索输入框，默认是 */
  searchable?: boolean;
  /** 搜索范围，默认 level */
  searchScope?: CascaderSearchScope;
  /** 异步取子级。node 为 null 表示根层；仅在分支声明 hasChildren 且静态数据未给出 children 时触发 */
  getChildren?: (
    node: CascaderNode<T> | null,
    context: CascaderLoadContext,
  ) => Promise<CascaderNode<T>[] | CascaderLoadResult<T>>;
  /** 解析一个选中值的祖先链（异步场景下让触发器能回显路径），根在前、叶子在后 */
  resolvePath?: (value: string) => Promise<CascaderNode<T>[]>;
  /** 受控导航路径（分支 value 数组，最深在后） */
  path?: string[];
  defaultPath?: string[];
  onPathChange?: (path: string[]) => void;
  /** 受控搜索词 */
  inputValue?: string;
  defaultInputValue?: string;
  onInputValueChange?: (query: string) => void;
  /** 受控弹层开关 */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 树模式受控展开分支 */
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (expanded: string[]) => void;
  /** 长层级虚拟化（drill 与 tree 模式），默认关 */
  virtualized?: boolean;
  /** 页脚命令列表 */
  footerActions?: CascaderActionItem[];
  /** 覆盖任意界面文案与播报文案 */
  labels?: Partial<CascaderLabels>;
  /** 自定义行内容渲染；返回 null 时回落到默认行 */
  renderLabel?: (node: CascaderNode<T>) => ReactNode;
  /** 单选提交后是否关闭弹层，默认是 */
  closeOnSelect?: boolean;
  /** 多选触发器是否以可移除芯片回显，默认是 */
  chips?: boolean;
  /** 是否允许清空选中，默认是 */
  clearable?: boolean;
  /** 打开时是否导航到选中值所在层级，默认是（树模式不适用） */
  revealSelection?: boolean;
  /** 标签文本，自动关联触发器 */
  label?: string;
  placeholder?: string;
  hint?: string;
  error?: string;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  "aria-label"?: string;
  variant?: "default" | "filled" | "elevated";
  size?: "sm" | "md" | "lg";
  radius?: "md" | "lg" | "pill";
}

export interface CascaderSingleProps<T = unknown> extends CascaderBaseProps<T> {
  multiple?: false;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null, details: CascaderChangeDetails<T>) => void;
  max?: never;
  cascade?: never;
}

export interface CascaderMultipleProps<T = unknown> extends CascaderBaseProps<T> {
  multiple: true;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[], details: CascaderChangeDetails<T>) => void;
  /** 选中数量上限；超过上限的拾取会被拒绝并播报 */
  max?: number;
  /** 勾选分支时连带整个已知子树，默认关 */
  cascade?: boolean;
}

export type CascaderProps<T = unknown> = CascaderSingleProps<T> | CascaderMultipleProps<T>;
type Base<T> = ReturnType<typeof useCascaderController<T>>;

/** 当前列表内容的推导：层级行、搜索命中、树模式铺平。useMemo 的依赖都是稳定引用 */
const useDerivedRows = <T,>(base: Base<T>, props: CascaderProps<T>) => {
  const searching = base.query.trim().length > 0;
  const scope = props.searchScope ?? "level";
  const levelState = base.loader.loadStates.get(base.asyncKey);

  const levelRows = useMemo(() => {
    // level 范围的搜索只过滤当前层；分页哨兵行不参与过滤，始终吊在末尾
    const visible =
      searching && scope === "level"
        ? filterCascaderLevel(base.levelNodes, base.query)
        : base.levelNodes;
    if (!levelState?.hasMore || searching) {
      return visible;
    }
    return [
      ...visible,
      createCascaderMoreNode(base.asyncKey, base.levelNodes.length) as CascaderNode<T>,
    ];
  }, [base.levelNodes, base.query, levelState?.hasMore, base.asyncKey, searching, scope]);

  const searchResults = useMemo(() => {
    if (!searching || scope === "level") return null;
    const within = scope === "deep" ? base.levelKey : null;
    return searchCascaderDeep(base.index, base.query, { within });
  }, [searching, scope, base.index, base.query, base.levelKey]);

  const sentinels = useMemo(() => {
    const keys = new Set<string>();
    for (const [key, state] of base.loader.loadStates) {
      if (state.hasMore) keys.add(key);
    }
    return keys;
  }, [base.loader.loadStates]);

  const treeRows = useMemo(() => {
    if (base.mode !== "tree") return [];
    if (searching && searchResults) {
      return searchResults.map((node, i) => ({
        node,
        depth: 0,
        branch: false,
        expanded: false,
        setSize: searchResults.length,
        posInSet: i + 1,
      }));
    }
    return flattenCascaderTree(base.index, base.expanded, sentinels);
  }, [base.mode, base.index, base.expanded, sentinels, searching, searchResults]);

  const listItems = useMemo(() => {
    if (base.mode === "tree") return treeRows.map((row) => row.node);
    if (searchResults) return searchResults;
    return levelRows;
  }, [base.mode, treeRows, searchResults, levelRows]);

  return { searching, scope, levelRows, searchResults, treeRows, listItems, levelState };
};

type Derived<T> = ReturnType<typeof useDerivedRows<T>>;

/** 导航动作：下钻、返回上层、面包屑跳转、树模式展开切换 */
const buildNavigation = <T,>(base: Base<T>) => {
  const navigate = (node: CascaderNode<T>) => {
    if (base.mode === "tree") {
      if (!base.expanded.has(node.value)) {
        base.setExpandedArr([...base.expandedArr, node.value]);
        const count = base.index.childrenOf.get(node.value)?.length ?? 0;
        base.announce(base.labels.expandedAnnouncement(node.label, count));
      }
    } else {
      // 下钻路径取真实祖先链：浏览时等同于追加，搜索命中跳转时当前路径本来就不是答案
      base.setPath(getCascaderPath(base.index, node.value).map((entry) => entry.value));
      const count = base.index.childrenOf.get(node.value)?.length ?? 0;
      const depth = (base.index.depthOf.get(node.value) ?? 0) + 2;
      base.announce(base.labels.levelAnnouncement(node.label, depth, count));
    }
    base.setQuery("");
    // drill/columns 换层后没有任何行该保留高亮；tree 展开时高亮必须留在原行（APG）
    if (base.mode !== "tree") base.setHighlighted(undefined);
    ensureBranchLevel(base, node);
  };

  const popLevel = () => {
    if (base.path.length === 0) return;
    base.setPath(base.path.slice(0, -1));
    base.setQuery("");
    base.setHighlighted(undefined);
    if (base.path.length === 1)
      base.announce(base.labels.rootAnnouncement(base.index.roots.length));
  };

  const navigateToDepth = (depth: number) => {
    base.setPath(base.path.slice(0, depth));
    base.setQuery("");
    base.setHighlighted(undefined);
    if (depth === 0) base.announce(base.labels.rootAnnouncement(base.index.roots.length));
  };

  const toggleExpanded = (value: string) => {
    const node = base.index.byValue.get(value);
    if (base.expanded.has(value)) {
      base.setExpandedArr(base.expandedArr.filter((entry) => entry !== value));
      if (node) base.announce(base.labels.collapsedAnnouncement(node.label));
      return;
    }
    base.setExpandedArr([...base.expandedArr, value]);
    if (node) {
      const count = base.index.childrenOf.get(value)?.length ?? 0;
      base.announce(base.labels.expandedAnnouncement(node.label, count));
      ensureBranchLevel(base, node);
    }
  };

  return { navigate, popLevel, navigateToDepth, toggleExpanded };
};

/** 异步分支取数：声明了 hasChildren 且静态数据未覆盖时才发起 */
const ensureBranchLevel = <T,>(base: Base<T>, node: CascaderNode<T>) => {
  if (!base.props.getChildren) return;
  if ((base.index.childrenOf.get(node.value)?.length ?? 0) > 0) return;
  base.loader.requestLevel(node.value, node);
};

/** 选中值解析为节点：索引优先，缺失时退化为裸 value 占位（异步未加载场景） */
const buildResolver =
  <T,>(base: Base<T>) =>
  (value: string): CascaderNode<T> =>
    base.index.byValue.get(value) ??
    base.resolvedNodes.get(value) ??
    ({ value, label: value } as CascaderNode<T>);

/** 向使用方播报选中变化 */
const emitSelection = <T,>(
  base: Base<T>,
  resolveNode: (value: string) => CascaderNode<T>,
  values: string[],
  node: CascaderNode<T> | null,
  reason: CascaderChangeReason,
) => {
  const nodes = values.map((value) => resolveNode(value));
  const path = node ? getCascaderPath(base.index, node.value) : [];
  const details = { node, path, nodes, reason };
  if (base.props.multiple) {
    base.props.onValueChange?.(values, details);
  } else {
    (base.props.onValueChange as ((value: string | null, d: typeof details) => void) | undefined)?.(
      values[0] ?? null,
      details,
    );
  }
};

/** 级联提交：扫入或移出整棵已知子树，上限拒绝时只播报不改状态 */
const commitCascade = <T,>(
  base: Base<T>,
  resolveNode: (v: string) => CascaderNode<T>,
  node: CascaderNode<T>,
) => {
  const selected = base.selectedValues;
  const isSelected = selected.includes(node.value);
  const next = applyCascadeSelection(base.index, selected, node.value, !isSelected, (entry) =>
    isCascaderSelectable(base.index, entry, base.selectable),
  );
  if (!isSelected && base.max != null && next.length > base.max) {
    base.announce(base.labels.maxReachedAnnouncement(base.max));
    return;
  }
  base.setSelectedValues(next);
  emitSelection(base, resolveNode, next, node, isSelected ? "deselect" : "select");
  const swept = Math.abs(next.length - selected.length) - 1;
  if (swept > 0) base.announce(base.labels.cascadeAnnouncement(node.label, swept, !isSelected));
};

/** 普通多选提交：切换成员关系，上限拒绝时只播报 */
const commitMultiple = <T,>(
  base: Base<T>,
  resolveNode: (v: string) => CascaderNode<T>,
  node: CascaderNode<T>,
) => {
  const selected = base.selectedValues;
  const isSelected = selected.includes(node.value);
  if (!isSelected && base.max != null && selected.length >= base.max) {
    base.announce(base.labels.maxReachedAnnouncement(base.max));
    return;
  }
  const next = isSelected
    ? selected.filter((value) => value !== node.value)
    : [...selected, node.value];
  base.setSelectedValues(next);
  emitSelection(base, resolveNode, next, node, isSelected ? "deselect" : "select");
};

/** 装配运行时动作层 */
const buildCascaderActions = <T,>(base: Base<T>, derived: Derived<T>) => {
  const resolveNode = buildResolver(base);
  const navigation = buildNavigation(base);

  const commit = (node: CascaderNode<T>) => {
    if (!base.multiple) {
      base.setSelectedValues([node.value]);
      emitSelection(base, resolveNode, [node.value], node, "select");
      return;
    }
    if (base.cascade) commitCascade(base, resolveNode, node);
    else commitMultiple(base, resolveNode, node);
  };

  return {
    ...navigation,
    ...derived,
    resolveNode,
    commit,
    emitSelection: (values: string[], node: CascaderNode<T> | null, reason: CascaderChangeReason) =>
      emitSelection(base, resolveNode, values, node, reason),
    isBranch: (node: CascaderNode<T>) => isCascaderBranch(base.index, node),
    isDisabled: (node: CascaderNode<T>) => isCascaderDisabled(base.index, node),
    checkSelectable: (node: CascaderNode<T>) =>
      isCascaderSelectable(base.index, node, base.selectable),
    selectedDescendants: getCascaderSelectedDescendants(base.index, base.selectedValues),
    indeterminate: getCascaderIndeterminate(base.index, base.selectedValues),
  };
};
/** 一层的加载状态。刻意没有 idle 状态：「从未取过」用 Map 成员关系表达 */
interface CascaderLevelLoad {
  loading: boolean;
  error: boolean;
  hasMore: boolean;
  cursor?: string;
}

interface AsyncProps<T> {
  getChildren?: (
    node: CascaderNode<T> | null,
    context: { signal: AbortSignal; cursor?: string; reason?: "level" | "more" | "retry" },
  ) => Promise<CascaderNode<T>[] | CascaderLoadResult<T>>;
  /** 弹层打开或 inline 常驻时为 true；转为 false 会中止进行中的请求 */
  active: boolean;
}

interface Inflight {
  controller: AbortController;
}

const normalizeResult = <T,>(
  result: CascaderNode<T>[] | CascaderLoadResult<T>,
): CascaderLoadResult<T> =>
  Array.isArray(result)
    ? { items: result, hasMore: false }
    : {
        items: result.items,
        nextCursor: result.nextCursor,
        hasMore: result.hasMore ?? result.nextCursor != null,
      };

type Patch = (key: string, patch: Partial<CascaderLevelLoad>) => void;
type Append<T> = (key: string, items: readonly CascaderNode<T>[]) => void;

/** 发起一次加载：中止同键旧请求，成功后补页，失败后落 error 态 */
const fireLoad = <T,>(args: {
  key: string;
  node: CascaderNode<T> | null;
  cursor: string | undefined;
  reason: "level" | "more" | "retry";
  getChildren: NonNullable<AsyncProps<T>["getChildren"]>;
  inflight: Map<string, Inflight>;
  nodes: Map<string, CascaderNode<T> | null>;
  patch: Patch;
  append: Append<T>;
}) => {
  const { key, node, cursor, reason, getChildren, inflight, nodes, patch, append } = args;
  inflight.get(key)?.controller.abort();
  const controller = new AbortController();
  const ticket: Inflight = { controller };
  inflight.set(key, ticket);
  nodes.set(key, node);
  patch(key, { loading: true, error: false });

  const settle = (fn: () => void) => {
    if (controller.signal.aborted || inflight.get(key) !== ticket) return;
    fn();
  };

  getChildren(node, { signal: controller.signal, cursor, reason })
    .then((result) =>
      settle(() => {
        const normalized = normalizeResult(result);
        append(key, normalized.items);
        patch(key, {
          loading: false,
          error: false,
          hasMore: normalized.hasMore ?? false,
          cursor: normalized.nextCursor,
        });
      }),
    )
    .catch(() => settle(() => patch(key, { loading: false, error: true })));
};

type FireFn<T> = (
  key: string,
  node: CascaderNode<T> | null,
  cursor: string | undefined,
  reason: "level" | "more" | "retry",
) => void;

/** 分页守卫：只在空闲且确实有下一页时发起 */
const loadMoreImpl = <T,>(
  state: CascaderLevelLoad | undefined,
  fire: FireFn<T>,
  key: string,
  node: CascaderNode<T> | null,
) => {
  if (!state || state.loading || !state.hasMore) return;
  fire(key, node, state.cursor, "more");
};

/** 重试守卫：只在空闲时发起 */
const retryImpl = <T,>(
  state: CascaderLevelLoad | undefined,
  fire: FireFn<T>,
  key: string,
  node: CascaderNode<T> | null,
) => {
  if (!state || state.loading) return;
  fire(key, node, state.cursor, "retry");
};

/** 中止全部进行中请求；返回是否清空了任何票据 */
const abortInflight = (inflight: { current: Map<string, Inflight> }) => {
  for (const ticket of inflight.current.values()) ticket.controller.abort();
  inflight.current.clear();
};

/** 弹层关闭时中止全部进行中的请求（分页缓存保留），卸载时也全部中止 */
const useInflightAbort = (inflight: { current: Map<string, Inflight> }, active: boolean) => {
  useEffect(() => {
    if (!active) abortInflight(inflight);
  }, [active, inflight]);

  useEffect(() => {
    const map = inflight.current;
    return () => {
      for (const ticket of map.values()) ticket.controller.abort();
    };
  }, [inflight]);
};

/** fire 与三个加载动作的装配：全部逻辑读 ref，引用永远稳定 */
const useLoadFire = <T,>(
  getChildren: AsyncProps<T>["getChildren"],
  patch: Patch,
  append: Append<T>,
  loadStatesRef: { current: Map<string, CascaderLevelLoad> },
  inflight: { current: Map<string, Inflight> },
  nodes: { current: Map<string, CascaderNode<T> | null> },
) => {
  const fire = useCallback(
    (
      key: string,
      node: CascaderNode<T> | null,
      cursor: string | undefined,
      reason: "level" | "more" | "retry",
    ) => {
      if (!getChildren) return;
      fireLoad({
        key,
        node,
        cursor,
        reason,
        getChildren,
        inflight: inflight.current,
        nodes: nodes.current,
        patch,
        append,
      });
    },
    [getChildren, patch, append, inflight, nodes],
  );

  /** 请求某层首页；取过（无论成败）或进行中不重复发起，失败交给 retry */
  const requestLevel = useCallback(
    (key: string, node: CascaderNode<T> | null) => {
      if (loadStatesRef.current.has(key) || inflight.current.has(key)) return;
      fire(key, node, undefined, "level");
    },
    [fire, loadStatesRef, inflight],
  );

  const loadMore = useCallback(
    (key: string) =>
      loadMoreImpl(loadStatesRef.current.get(key), fire, key, nodes.current.get(key) ?? null),
    [fire, loadStatesRef, nodes],
  );

  const retry = useCallback(
    (key: string) =>
      retryImpl(loadStatesRef.current.get(key), fire, key, nodes.current.get(key) ?? null),
    [fire, loadStatesRef, nodes],
  );

  return { requestLevel, loadMore, retry };
};

const useCascaderAsync = <T = unknown,>({ getChildren, active }: AsyncProps<T>) => {
  const [pages, setPages] = useState<Map<string, readonly CascaderNode<T>[]>>(new Map());
  const [loadStates, setLoadStates] = useState<Map<string, CascaderLevelLoad>>(new Map());
  const inflight = useRef(new Map<string, Inflight>());
  const nodes = useRef(new Map<string, CascaderNode<T> | null>());
  const loadStatesRef = useRef(loadStates);
  useEffect(() => {
    loadStatesRef.current = loadStates;
  }, [loadStates]);

  const patch: Patch = useCallback((key, partial) => {
    setLoadStates((prev) => {
      const next = new Map(prev);
      next.set(key, { loading: false, error: false, hasMore: false, ...prev.get(key), ...partial });
      return next;
    });
  }, []);

  const append: Append<T> = useCallback((key, items) => {
    setPages((prev) => {
      const next = new Map(prev);
      next.set(key, [...(prev.get(key) ?? []), ...items]);
      return next;
    });
  }, []);

  const { requestLevel, loadMore, retry } = useLoadFire(
    getChildren,
    patch,
    append,
    loadStatesRef,
    inflight,
    nodes,
  );
  useInflightAbort(inflight, active);
  return { pages, loadStates, requestLevel, loadMore, retry };
};
/* oxlint-disable jsx-a11y/prefer-tag-over-role -- 回放列与多列容器都是 WAI-ARIA group 语义；fieldset 会引入错误的表单联想与默认样式 */
/**
 * Cascader 的多列模式（Miller columns）：打开的层级路径并排成列。
 * 只有最深一列是真正的 listbox；回放列的行是普通按钮，点击分支在该深度重建路径。
 */

/** 回放行的无障碍名：回放行不能携带 aria-selected，选中态写进名字里 */
const trailRowName = <T,>(
  runtime: CascaderRuntime<T>,
  node: CascaderNode<T>,
  branch: boolean,
  selected: boolean,
  indeterminate: boolean,
) =>
  [
    node.label,
    branch ? runtime.labels.branchAffordance : null,
    selected ? runtime.labels.selectedState : null,
    indeterminate ? runtime.labels.partiallySelectedState : null,
  ].filter(Boolean);

/** 回放列的分支点击：路径重建为「该列深度 + 此分支」而不是简单追加；异步层按需取数 */
const drillTrailAt = <T,>(runtime: CascaderRuntime<T>, node: CascaderNode<T>, depth: number) => {
  runtime.setPath([...runtime.path.slice(0, depth), node.value]);
  runtime.setQuery("");
  const unloaded = (runtime.index.childrenOf.get(node.value)?.length ?? 0) === 0;
  if (runtime.props.getChildren && unloaded) runtime.loader.requestLevel(node.value, node);
};

/** 回放列里的一行：普通按钮，叶子点击提交，分支点击在该深度重建路径 */
const TrailRow = <T,>({
  node,
  runtime,
  depth,
}: {
  node: CascaderNode<T>;
  runtime: CascaderRuntime<T>;
  depth: number;
}) => {
  const branch = runtime.isBranch(node);
  const disabled = runtime.isDisabled(node);
  const selected = runtime.selectedValues.includes(node.value);
  const indeterminate = !selected && runtime.indeterminate.has(node.value);
  const onOpenTrail = runtime.path[depth] === node.value;

  const handleClick = (event: ReactMouseEvent<HTMLElement>) => {
    event.preventDefault();
    if (disabled) return;
    if (branch) {
      drillTrailAt(runtime, node, depth);
      return;
    }
    if (runtime.checkSelectable(node)) runtime.commit(node);
  };

  const stateBits = trailRowName(runtime, node, branch, selected, indeterminate);

  return (
    <button
      type="button"
      tabIndex={-1}
      aria-disabled={disabled || undefined}
      aria-expanded={branch && onOpenTrail ? true : undefined}
      data-disabled={disabled || undefined}
      data-selected={selected || undefined}
      data-indeterminate={indeterminate || undefined}
      aria-label={stateBits.join("，")}
      onClick={handleClick}
      onMouseDown={(event) => event.preventDefault()}
      className={cn(
        cascaderTrailRowVariants(),
        "group/row",
        onOpenTrail && "bg-accent/70 text-accent-foreground",
      )}
    >
      <CascaderRowContent node={node} runtime={runtime} replay />
    </button>
  );
};

/** 一个回放列：某层的已加载节点，独立滚动 */
const TrailPane = <T,>({ runtime, depth }: { runtime: CascaderRuntime<T>; depth: number }) => {
  const parentKey = depth === 0 ? null : runtime.path[depth - 1]!;
  const nodes = getCascaderChildren(runtime.index, parentKey);
  return (
    <div
      data-slot="cascader-trail-pane"
      role="group"
      aria-label={
        parentKey ? runtime.index.byValue.get(parentKey)?.label : runtime.labels.rootLevel
      }
      className={cn(
        "w-44 shrink-0 overflow-y-auto overscroll-contain border-0 border-r border-solid border-border/60 p-1 dark:border-white/8",
        CASCADER_LIST_HEIGHT_CLASS,
      )}
    >
      {nodes.map((node) => (
        <TrailRow key={node.value} node={node} runtime={runtime} depth={depth} />
      ))}
    </div>
  );
};

/** 多列视图：回放列 + 最深活动列；搜索时退化为单列表 */
const CascaderColumnsView = <T,>({ runtime }: { runtime: CascaderRuntime<T> }) => {
  if (runtime.searching) {
    return <CascaderListBox runtime={runtime} />;
  }
  return (
    <div
      data-slot="cascader-columns"
      role="group"
      aria-label={runtime.labels.columnsLabel}
      className="flex min-h-0 overflow-x-auto"
    >
      {runtime.path.map((_, depth) => (
        <TrailPane key={depth} runtime={runtime} depth={depth} />
      ))}
      <div data-slot="cascader-active-pane" className="w-44 min-w-0 shrink-0">
        <CascaderListBox runtime={runtime} />
      </div>
    </div>
  );
};
/** 根层在 childrenOf 中的键。NUL 前缀保证不与任何真实 value 冲突 */
const CASCADER_ROOT_KEY = "\u0000root";

/** 分页伪节点前缀：伪节点是真实行，保证高亮下标与渲染数组一致 */
const CASCADER_MORE_PREFIX = "\u0000more:";

const isCascaderMoreNode = (node: CascaderNode): boolean =>
  node.value.startsWith(CASCADER_MORE_PREFIX);

/** 构造某层的分页伪节点；label 为空，保证 typeahead 字母永远不会落到它身上 */
const createCascaderMoreNode = (parentKey: string, loadedCount = 0): CascaderNode => ({
  value: `${CASCADER_MORE_PREFIX}${parentKey}`,
  label: "",
  count: loadedCount,
});

/** 分页伪节点所属的层级键；真实节点返回 null */
const getCascaderMoreParent = (node: CascaderNode): string | null =>
  isCascaderMoreNode(node) ? node.value.slice(CASCADER_MORE_PREFIX.length) : null;

/** 两种输入形状归一化为同一个索引。环防护深度；重复 value 先到者得 */
const buildCascaderIndex = <T = unknown,>(
  items: readonly CascaderNode<T>[] | undefined,
  getParent?: (node: CascaderNode<T>) => string | null | undefined,
): CascaderIndex<T> => {
  const byValue = new Map<string, CascaderNode<T>>();
  const childrenOf = new Map<string, CascaderNode<T>[]>();
  const parentOf = new Map<string, string | null>();
  const depthOf = new Map<string, number>();
  const all: CascaderNode<T>[] = [];

  const push = (parentKey: string, node: CascaderNode<T>) => {
    const bucket = childrenOf.get(parentKey);
    if (bucket) bucket.push(node);
    else childrenOf.set(parentKey, [node]);
  };

  const register = (node: CascaderNode<T>, parent: string | null, depth: number) => {
    if (node == null || byValue.has(node.value)) return;
    byValue.set(node.value, node);
    parentOf.set(node.value, parent);
    depthOf.set(node.value, depth);
    all.push(node);
    push(parent ?? CASCADER_ROOT_KEY, node);
  };

  if (getParent) {
    rewireFlatAdjacency(items, getParent, all, { byValue, childrenOf, parentOf, depthOf, push });
  } else {
    const walk = (
      nodes: readonly CascaderNode<T>[] | undefined,
      parent: string | null,
      depth: number,
    ) => {
      for (const node of nodes ?? []) {
        if (node == null || byValue.has(node.value)) continue;
        register(node, parent, depth);
        if (node.children?.length) walk(node.children, node.value, depth + 1);
      }
    };
    walk(items, null, 0);
  }

  return {
    byValue,
    childrenOf,
    parentOf,
    depthOf,
    roots: childrenOf.get(CASCADER_ROOT_KEY) ?? [],
    all,
  };
};

/** 扁平邻接数据的重连：先全部挂到根层，再按 getParent 指针搬回真正的父节点下 */
const rewireFlatAdjacency = <T,>(
  items: readonly CascaderNode<T>[] | undefined,
  getParent: (node: CascaderNode<T>) => string | null | undefined,
  all: CascaderNode<T>[],
  maps: {
    byValue: Map<string, CascaderNode<T>>;
    childrenOf: Map<string, CascaderNode<T>[]>;
    parentOf: Map<string, string | null>;
    depthOf: Map<string, number>;
    push: (parentKey: string, node: CascaderNode<T>) => void;
  },
) => {
  const registerFlat = (node: CascaderNode<T>) => {
    if (node == null || maps.byValue.has(node.value)) return;
    maps.byValue.set(node.value, node);
    maps.parentOf.set(node.value, null);
    maps.depthOf.set(node.value, 0);
    all.push(node);
    maps.push(CASCADER_ROOT_KEY, node);
  };
  const rewireOne = (node: CascaderNode<T>) => {
    const raw = getParent(node);
    const parent = raw != null && maps.byValue.has(raw) ? raw : null;
    maps.parentOf.set(node.value, parent);
    const bucket = maps.childrenOf.get(CASCADER_ROOT_KEY);
    if (parent == null || !bucket?.includes(node)) return;
    bucket.splice(bucket.indexOf(node), 1);
    maps.push(parent, node);
  };
  for (const node of items ?? []) registerFlat(node);
  for (const node of all) rewireOne(node);
  for (const node of all) maps.depthOf.set(node.value, chainDepth(maps.parentOf, node.value));
};

/** 沿 parentOf 上溯的深度，环防护 */
const chainDepth = (parentOf: Map<string, string | null>, value: string): number => {
  let depth = 0;
  let cursor = parentOf.get(value) ?? null;
  const seen = new Set<string>([value]);
  while (cursor != null && !seen.has(cursor)) {
    seen.add(cursor);
    depth += 1;
    cursor = parentOf.get(cursor) ?? null;
  }
  return depth;
};

/**
 * 把已加载的异步页合并进静态索引。
 * 静态 items 优先；页数据只补充尚未出现的节点。copy-on-write：只有拿到新页的层级才换新数组。
 */
const mergeCascaderIndex = <T = unknown,>(
  base: CascaderIndex<T>,
  pages: ReadonlyMap<string, readonly CascaderNode<T>[]>,
): CascaderIndex<T> => {
  if (pages.size === 0) return base;

  const byValue = new Map(base.byValue);
  const childrenOf = new Map(base.childrenOf);
  const parentOf = new Map(base.parentOf);
  const depthOf = new Map(base.depthOf);
  const copied = new Set<string>();

  const append = (parentKey: string, node: CascaderNode<T>) => {
    let bucket = childrenOf.get(parentKey);
    if (!copied.has(parentKey)) {
      bucket = bucket ? bucket.slice() : [];
      childrenOf.set(parentKey, bucket);
      copied.add(parentKey);
    }
    bucket!.push(node);
  };

  const insert = (parentKey: string, nodes: readonly CascaderNode<T>[]) => {
    for (const node of nodes) {
      if (node == null || byValue.has(node.value)) continue;
      byValue.set(node.value, node);
      parentOf.set(node.value, parentKey === CASCADER_ROOT_KEY ? null : parentKey);
      append(parentKey, node);
      if (node.children?.length) insert(node.value, node.children);
    }
  };

  for (const [parentKey, nodes] of pages) insert(parentKey, nodes);

  for (const value of byValue.keys()) {
    if (!depthOf.has(value)) depthOf.set(value, chainDepth(parentOf, value));
  }

  const roots = childrenOf.get(CASCADER_ROOT_KEY) ?? [];
  const all = rebuildDepthFirstAll(byValue, childrenOf, roots);
  return { byValue, childrenOf, parentOf, depthOf, roots, all };
};

/** 深度优先重建全节点序列：根层起走一遍，漏网节点（环或孤儿）追加在末尾 */
const rebuildDepthFirstAll = <T,>(
  byValue: ReadonlyMap<string, CascaderNode<T>>,
  childrenOf: ReadonlyMap<string, CascaderNode<T>[]>,
  roots: readonly CascaderNode<T>[],
): CascaderNode<T>[] => {
  const all: CascaderNode<T>[] = [];
  const visited = new Set<string>();
  const walk = (nodes: readonly CascaderNode<T>[]) => {
    for (const node of nodes) {
      if (visited.has(node.value)) continue;
      visited.add(node.value);
      all.push(node);
      const children = childrenOf.get(node.value);
      if (children?.length) walk(children);
    }
  };
  walk(roots);
  for (const [value, node] of byValue) {
    if (!visited.has(value)) all.push(node);
  }
  return all;
};

/** 某层的子节点；parent 为空时取根层 */
const getCascaderChildren = <T,>(
  index: CascaderIndex<T>,
  parent?: string | null,
): CascaderNode<T>[] => index.childrenOf.get(parent ?? CASCADER_ROOT_KEY) ?? [];

/** 分支判定：有已知子节点，或声明了 hasChildren 的未加载层 */
const isCascaderBranch = <T,>(index: CascaderIndex<T>, node: CascaderNode<T>): boolean => {
  if (node.hasChildren) return true;
  return (index.childrenOf.get(node.value)?.length ?? 0) > 0;
};

/** 行尾计数：显式 count 优先于树内已知子节点数 */
const getCascaderCount = <T,>(index: CascaderIndex<T>, node: CascaderNode<T>): number => {
  if (typeof node.count === "number") return node.count;
  return index.childrenOf.get(node.value)?.length ?? 0;
};

/** 禁用判定：自身标记或任意祖先被禁用（禁用分支的整棵子树都不可选） */
const isCascaderDisabled = <T,>(index: CascaderIndex<T>, node: CascaderNode<T>): boolean => {
  if (node.disabled || index.byValue.get(node.value)?.disabled) return true;
  const seen = new Set<string>([node.value]);
  let cursor = index.parentOf.get(node.value) ?? null;
  while (cursor != null && !seen.has(cursor)) {
    seen.add(cursor);
    if (index.byValue.get(cursor)?.disabled) return true;
    cursor = parentOfSafe(index, cursor);
  }
  return false;
};

const parentOfSafe = <T,>(index: CascaderIndex<T>, value: string): string | null =>
  index.parentOf.get(value) ?? null;

/** 是否允许被提交为选中值 */
const isCascaderSelectable = <T,>(
  index: CascaderIndex<T>,
  node: CascaderNode<T>,
  selectable: CascaderSelectable<T>,
): boolean => {
  if (isCascaderMoreNode(node as CascaderNode)) return false;
  if (isCascaderDisabled(index, node)) return false;
  if (typeof selectable === "function") return selectable(node);
  if (selectable === "any") return true;
  return !isCascaderBranch(index, node);
};

/** value 的祖先链，根在前；异步数据未就位时为空数组 */
const getCascaderPath = <T,>(
  index: CascaderIndex<T>,
  value: string | null | undefined,
): CascaderNode<T>[] => {
  if (value == null) return [];
  const chain: CascaderNode<T>[] = [];
  const seen = new Set<string>();
  let cursor: string | null | undefined = value;
  while (cursor != null && !seen.has(cursor)) {
    seen.add(cursor);
    const node = index.byValue.get(cursor);
    if (!node) break;
    chain.unshift(node);
    cursor = index.parentOf.get(cursor) ?? null;
  }
  return chain;
};

/** 收集 value 下全部已知节点（含自身），根在前；级联勾选向下扫用 */
const collectCascaderSubtree = <T,>(index: CascaderIndex<T>, value: string): CascaderNode<T>[] => {
  const root = index.byValue.get(value);
  if (!root) return [];
  const out: CascaderNode<T>[] = [];
  const seen = new Set<string>();
  const walk = (node: CascaderNode<T>) => {
    if (seen.has(node.value)) return;
    seen.add(node.value);
    out.push(node);
    for (const child of index.childrenOf.get(node.value) ?? []) walk(child);
  };
  walk(root);
  return out;
};
/** 命令的稳定 key：显式 value、字符串 label、下标，逐级回退 */
const actionKey = (action: CascaderActionItem, index: number) =>
  action.value ?? (typeof action.label === "string" ? action.label : `action-${index}`);

/** 命令行首的图标槽 */
const ActionIcon = ({ icon }: { icon: CascaderActionItem["icon"] }) =>
  icon ? (
    <span
      aria-hidden="true"
      className="inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground"
    >
      {icon}
    </span>
  ) : null;

/** 子菜单浮出层里的一条命令 */
const FlyoutRow = ({
  action,
  index,
  closePanel,
}: {
  action: CascaderActionItem;
  index: number;
  closePanel: () => void;
}) => (
  <button
    key={actionKey(action, index)}
    type="button"
    role="menuitem"
    aria-disabled={action.disabled || undefined}
    data-disabled={action.disabled || undefined}
    onClick={() => {
      if (action.disabled) return;
      action.onSelect?.();
      closePanel();
    }}
    className={cascaderActionVariants()}
  >
    <ActionIcon icon={action.icon} />
    <span className="truncate">{action.label}</span>
  </button>
);

/** 侧边浮出子菜单：只支持一层，刻意如此 */
const FlyoutMenu = <T,>({
  action,
  runtime,
  closePanel,
}: {
  action: CascaderActionItem;
  runtime: CascaderRuntime<T>;
  closePanel: () => void;
}) => (
  <div
    role="menu"
    aria-label={typeof action.label === "string" ? action.label : runtime.labels.actionsLabel}
    className="absolute top-0 left-full z-10 ml-1 min-w-40 rounded-xl border border-solid border-border/80 bg-popover/96 p-1 shadow-[0_10px_30px_-8px_rgba(0,0,0,0.12)] backdrop-blur-xl dark:border-white/10"
  >
    {(action.items ?? []).map((sub, index) => (
      <FlyoutRow key={actionKey(sub, index)} action={sub} index={index} closePanel={closePanel} />
    ))}
  </div>
);

interface RowProps<T> {
  action: CascaderActionItem;
  index: number;
  runtime: CascaderRuntime<T>;
  openFlyout: string | null;
  setOpenFlyout: (key: string | null) => void;
  closePanel: () => void;
}

/** 单条命令行：叶子命令直接执行，带子菜单的命令行切换浮出层 */
const FooterActionRow = <T,>({
  action,
  index,
  runtime,
  openFlyout,
  setOpenFlyout,
  closePanel,
}: RowProps<T>) => {
  const key = actionKey(action, index);
  const hasSub = Array.isArray(action.items) && action.items.length > 0;
  const flyoutOpen = openFlyout === key;

  const activate = () => {
    if (action.disabled) return;
    // 带子菜单的命令点击只开不关：悬停常常已经先开了，再切一次反而把它关掉
    if (hasSub) {
      setOpenFlyout(key);
      return;
    }
    action.onSelect?.();
    closePanel();
  };

  return (
    <div className="relative">
      <button
        type="button"
        role="menuitem"
        aria-disabled={action.disabled || undefined}
        aria-haspopup={hasSub ? "menu" : undefined}
        aria-expanded={hasSub ? flyoutOpen : undefined}
        data-disabled={action.disabled || undefined}
        onClick={activate}
        onMouseEnter={() => hasSub && setOpenFlyout(key)}
        className={cn(cascaderActionVariants(), hasSub && "justify-between")}
      >
        <span className="flex min-w-0 items-center gap-2">
          <ActionIcon icon={action.icon} />
          <span className="truncate">{action.label}</span>
        </span>
        {hasSub && (
          <ChevronRight
            aria-hidden="true"
            className="size-3.5 shrink-0 text-muted-foreground rtl:-scale-x-100"
          />
        )}
      </button>
      {hasSub && flyoutOpen && (
        <FlyoutMenu action={action} runtime={runtime} closePanel={closePanel} />
      )}
    </div>
  );
};

/** 连续同名单元归并：返回每行是否该带分组标题的标记序列（纯函数，不在渲染期 mutation） */
const groupHeaders = (actions: readonly CascaderActionItem[]): (string | null)[] => {
  let last: string | undefined;
  return actions.map((action) => {
    const header = action.group && action.group !== last ? action.group : null;
    last = action.group;
    return header;
  });
};

/** 页脚命令区整体：无命令时不渲染 */
const CascaderFooter = <T,>({ runtime }: { runtime: CascaderRuntime<T> }) => {
  const [openFlyout, setOpenFlyout] = useState<string | null>(null);
  const actions = runtime.props.footerActions;
  if (!actions || actions.length === 0) return null;

  const closePanel = () => {
    setOpenFlyout(null);
    if (!runtime.props.inline) runtime.setOpen(false);
  };

  return (
    <div
      data-slot="cascader-footer"
      role="menu"
      aria-label={runtime.labels.actionsLabel}
      className="shrink-0 border-0 border-t border-solid border-border/70 p-1 dark:border-white/8"
    >
      {groupHeaders(actions).map((header, index) => {
        const action = actions[index]!;
        return (
          <div key={actionKey(action, index)}>
            {header && (
              <div className="px-2 pt-1.5 pb-0.5 text-[11px] font-medium tracking-wide text-muted-foreground/80">
                {header}
              </div>
            )}
            <FooterActionRow
              action={action}
              index={index}
              runtime={runtime}
              openFlyout={openFlyout}
              setOpenFlyout={setOpenFlyout}
              closePanel={closePanel}
            />
          </div>
        );
      })}
    </div>
  );
};
interface EventDetails {
  cancel: () => void;
  isCanceled?: boolean;
  reason?: string;
}

/** 键盘或行层漏网的分支/分页/禁用提交在这里否决；合法提交转发给 commit */
const vetoOrCommit = <T,>(
  runtime: CascaderRuntime<T>,
  pressed: CascaderNode<T>,
  details: EventDetails,
  closeOnSelect: boolean,
) => {
  if (isCascaderMoreNode(pressed as CascaderNode)) {
    details.cancel();
    const parent = getCascaderMoreParent(pressed as CascaderNode);
    if (!parent) return;
    const state = runtime.loader.loadStates.get(parent);
    if (state?.error) runtime.loader.retry(parent);
    else runtime.loader.loadMore(parent);
    return;
  }
  if (runtime.isDisabled(pressed)) {
    details.cancel();
    return;
  }
  if (!runtime.checkSelectable(pressed) && runtime.isBranch(pressed)) {
    details.cancel();
    runtime.navigate(pressed);
    return;
  }
  if (!runtime.multiple && !closeOnSelect) details.cancel();
  runtime.commit(pressed);
};

/** Base UI 的选中变化：分辨按下的是哪一行，转发否决或提交 */
const handleCascaderValueChange = <T,>(
  runtime: CascaderRuntime<T>,
  closeOnSelect: boolean,
  next: CascaderNode<T> | CascaderNode<T>[] | null,
  details: EventDetails,
) => {
  const nodes = Array.isArray(next) ? next : next ? [next] : [];
  const before = new Set(runtime.selectedValues);

  // 清空：单选得到 null，多选得到空数组
  if (nodes.length === 0 && runtime.selectedValues.length > 0) {
    runtime.setSelectedValues([]);
    runtime.emitSelection([], null, "clear");
    return;
  }

  const added = nodes.find((node) => !before.has(node.value));
  const removedValue = runtime.multiple
    ? runtime.selectedValues.find((value) => !nodes.some((node) => node.value === value))
    : undefined;
  const pressed = added ?? (removedValue != null ? runtime.resolveNode(removedValue) : undefined);
  if (!pressed) return;
  vetoOrCommit(runtime, pressed, details, closeOnSelect);
};

/** 打开时按需导航到选中值所在层级，并播报根层 */
const handleCascaderOpenChange = <T,>(
  runtime: CascaderRuntime<T>,
  revealSelection: boolean,
  nextOpen: boolean,
  details?: EventDetails,
) => {
  if (details?.isCanceled) return;
  runtime.setOpen(nextOpen);
  if (!nextOpen) return;
  if (runtime.mode !== "tree") {
    runtime.announce(runtime.labels.rootAnnouncement(runtime.index.roots.length));
  }
  const first = runtime.selectedValues[0];
  if (!revealSelection || runtime.mode === "tree" || first == null) return;
  const chain = getCascaderPath(runtime.index, first);
  // 根层叶子的链长为 1，slice 出空路径回到根层；链为空说明异步数据未就位，保持现状
  if (chain.length > 0) runtime.setPath(chain.slice(0, -1).map((node) => node.value));
};

/** 搜索输入：更新查询词；deep/global 范围播报命中数 */
const handleCascaderInputChange = <T,>(
  runtime: CascaderRuntime<T>,
  searchScope: "level" | "deep" | "global",
  value: string,
) => {
  runtime.setQuery(value);
  if (!value.trim() || searchScope === "level") return;
  const within = searchScope === "deep" ? runtime.levelKey : null;
  const hits = searchCascaderDeep(runtime.index, value, { within });
  runtime.announce(runtime.labels.resultsAnnouncement(hits.length));
};
/** 书写方向判定：最近的 dir 属性优先，缺省 ltr */
const isCascaderRtl = (element: Element): boolean => {
  const explicit = element.closest("[dir]")?.getAttribute("dir")?.toLowerCase();
  if (explicit === "rtl") return true;
  if (explicit === "ltr") return false;
  return document.documentElement.getAttribute("dir")?.toLowerCase() === "rtl";
};

interface CaretState {
  atStart: boolean;
  atEnd: boolean;
}

const caretState = (field: HTMLInputElement, queryLength: number): CaretState => ({
  atStart: field.selectionStart === 0 && field.selectionEnd === 0,
  atEnd: field.selectionStart === queryLength && field.selectionEnd === queryLength,
});

/** drill/columns 的层级键：前进键进分支，后退键或空查询退格回上层 */
const handleLevelKeys = <T,>(
  event: ReactKeyboardEvent<HTMLInputElement>,
  runtime: CascaderRuntime<T>,
  caret: CaretState,
  forwardKey: string,
  backKey: string,
) => {
  if (event.key === forwardKey && caret.atEnd) {
    const highlighted = runtime.highlighted;
    if (highlighted && runtime.isBranch(highlighted)) {
      event.preventDefault();
      runtime.navigate(highlighted);
    }
    return;
  }
  const backspaceExit = event.key === "Backspace" && runtime.query.length === 0;
  const backKeyExit = event.key === backKey && caret.atStart;
  if ((backspaceExit || backKeyExit) && runtime.path.length > 0) {
    event.preventDefault();
    runtime.popLevel();
  }
};

/** 树模式的 APG 键：前进键展开或进入第一个子节点，后退键收起或移到父级 */
const handleTreeKeys = <T,>(
  event: ReactKeyboardEvent<HTMLInputElement>,
  runtime: CascaderRuntime<T>,
  caret: CaretState,
  forwardKey: string,
  backKey: string,
) => {
  const forward = event.key === forwardKey;
  const backward = event.key === backKey;
  if ((!forward && !backward) || (forward ? !caret.atEnd : !caret.atStart)) return;
  const highlighted = runtime.highlighted;
  if (!highlighted) return;
  const rows = runtime.treeRows;
  const rowIndex = rows.findIndex((row) => row.node.value === highlighted.value);
  if (rowIndex < 0) return;
  const row = rows[rowIndex]!;

  if (forward) {
    treeForward(event, runtime, rows, row, rowIndex);
    return;
  }
  treeBackward(event, runtime, rows, row);
};

/** 树模式前进键：收起时展开；已展开则高亮移进第一个子节点（铺平序列中紧随父行） */
const treeForward = <T,>(
  event: ReactKeyboardEvent<HTMLInputElement>,
  runtime: CascaderRuntime<T>,
  rows: CascaderRuntime<T>["treeRows"],
  row: CascaderRuntime<T>["treeRows"][number],
  rowIndex: number,
) => {
  if (!row.branch) return;
  event.preventDefault();
  if (!row.expanded) {
    runtime.navigate(row.node);
    return;
  }
  const child = rows[rowIndex + 1];
  if (child && child.depth === row.depth + 1) {
    moveHighlightTo(event.currentTarget, runtime, rowIndex + 1);
  }
};

/** 树模式后退键：展开的分支收起；否则高亮移回父级（合成方向键驱动，底座没有命令式 setter） */
const treeBackward = <T,>(
  event: ReactKeyboardEvent<HTMLInputElement>,
  runtime: CascaderRuntime<T>,
  rows: CascaderRuntime<T>["treeRows"],
  row: CascaderRuntime<T>["treeRows"][number],
) => {
  if (row.branch && row.expanded) {
    event.preventDefault();
    runtime.toggleExpanded(row.node.value);
    return;
  }
  const parentValue = runtime.index.parentOf.get(row.node.value);
  if (!parentValue) return;
  const parentRow = rows.find((entry) => entry.node.value === parentValue);
  if (!parentRow) return;
  event.preventDefault();
  moveHighlightTo(event.currentTarget, runtime, rows.indexOf(parentRow));
};

/**
 * 通过合成方向键事件把高亮移动到目标行。
 * 高亮状态在 React 重渲染后才更新，同步循环里重读永远是陈旧值，
 * 所以一次性算好步数差量派发，不在循环里回头读状态。
 */
const moveHighlightTo = <T,>(
  field: HTMLInputElement,
  runtime: CascaderRuntime<T>,
  targetIndex: number,
) => {
  const rows = runtime.treeRows;
  const highlighted = runtime.highlighted;
  if (!highlighted) return;
  const current = rows.findIndex((row) => row.node.value === highlighted.value);
  if (current < 0) return;
  const delta = targetIndex - current;
  const key = delta > 0 ? "ArrowDown" : "ArrowUp";
  for (let step = 0; step < Math.abs(delta); step += 1) {
    field.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
  }
};

/** 搜索输入框的按键总入口 */
const handleCascaderKeyDown = <T,>(
  event: ReactKeyboardEvent<HTMLInputElement>,
  runtime: CascaderRuntime<T>,
) => {
  if (event.defaultPrevented) return;
  const field = event.currentTarget;
  const caret = caretState(field, runtime.query.length);
  // 输入框在 portal 里，closest("[dir]") 摸不到树外的 dir 上下文；根元素始终在树内
  const rtl = isCascaderRtl(runtime.rootRef?.current ?? field);
  const forwardKey = rtl ? "ArrowLeft" : "ArrowRight";
  const backKey = rtl ? "ArrowRight" : "ArrowLeft";

  if (runtime.mode === "tree") {
    handleTreeKeys(event, runtime, caret, forwardKey, backKey);
    return;
  }
  handleLevelKeys(event, runtime, caret, forwardKey, backKey);
};
const CASCADER_DEFAULT_LABELS: CascaderLabels = {
  search: (parentLabel) => (parentLabel ? `在${parentLabel}中搜索…` : "搜索…"),
  back: "返回上一层",
  loading: "正在加载…",
  loadingMore: "正在加载更多…",
  loadMore: "加载更多",
  error: "加载失败",
  retry: "重试",
  empty: "没有可选项",
  placeholder: "请选择…",
  listSeparator: "、",
  selectedCount: (count) => `已选 ${count} 项`,
  breadcrumbLabel: "面包屑",
  chipsLabel: "已选项目",
  removeChip: (label) => `移除 ${label}`,
  pathSeparator: "/",
  rootLevel: "顶层",
  itemCount: (count) => `${count} 项`,
  branchAffordance: "子菜单",
  selectedState: "已选中",
  partiallySelectedState: "部分选中",
  columnsLabel: "层级列",
  actionsLabel: "操作",
  panelLabel: "级联选择面板",
  clearLabel: "清除选择",
  keyboardHint: (mode, dir) => {
    const forward = dir === "rtl" ? "左" : "右";
    const back = dir === "rtl" ? "右" : "左";
    if (mode === "tree") return `按${forward}方向键展开分支，按${back}方向键收起或移到父级`;
    return `按${forward}方向键进入分支，按${back}方向键或退格键返回上一层`;
  },
  rootAnnouncement: (count) => `顶层，共 ${count} 项`,
  levelAnnouncement: (parentLabel, depth, count) =>
    `${parentLabel}，第 ${depth} 层，共 ${count} 项`,
  expandedAnnouncement: (label, count) => `已展开 ${label}，共 ${count} 项`,
  collapsedAnnouncement: (label) => `已收起 ${label}`,
  resultsAnnouncement: (count) => `共 ${count} 个匹配结果`,
  maxReachedAnnouncement: (max) => `最多只能选择 ${max} 项`,
  cascadeAnnouncement: (label, count, selecting) =>
    selecting ? `已选中 ${label} 及其 ${count} 个后代` : `已移除 ${label} 及其 ${count} 个后代`,
};

/** 合并使用方覆盖项与默认值 */
const mergeCascaderLabels = (overrides?: Partial<CascaderLabels>): CascaderLabels => ({
  ...CASCADER_DEFAULT_LABELS,
  ...overrides,
});
interface VetoableEvent {
  preventBaseUIHandler?: () => void;
  preventDefault: () => void;
  stopPropagation: () => void;
}

/** 行层拦截：阻止底座把这次点击当作提交 */
const veto = (event: VetoableEvent) => {
  event.preventDefault();
  event.stopPropagation();
  event.preventBaseUIHandler?.();
};

/** 推进分页：错误态重试，空闲态取下一页 */
const advancePage = <T,>(node: CascaderNode<T>, runtime: CascaderRuntime<T>) => {
  const parent = getCascaderMoreParent(node as CascaderNode);
  if (!parent) return;
  const state = runtime.loader.loadStates.get(parent);
  if (state?.error) runtime.loader.retry(parent);
  else runtime.loader.loadMore(parent);
};

/** 分页行内容：加载中、失败重试与空闲三态 */
const MoreRowContent = <T,>({
  node,
  runtime,
}: {
  node: CascaderNode<T>;
  runtime: CascaderRuntime<T>;
}) => {
  const parent = getCascaderMoreParent(node as CascaderNode) ?? "";
  const state = runtime.loader.loadStates.get(parent);
  if (state?.loading) {
    return (
      <span className="flex items-center gap-2">
        <LoaderCircle
          aria-hidden="true"
          className="size-3.5 animate-spin motion-reduce:animate-none"
        />
        {runtime.labels.loadingMore}
      </span>
    );
  }
  if (state?.error) {
    return (
      <span className="flex items-center gap-2 text-destructive">
        {runtime.labels.error}·{runtime.labels.retry}
      </span>
    );
  }
  return <span>{runtime.labels.loadMore}</span>;
};

/** 树模式行的 aria 语义：层级、兄弟位次与展开态；非树模式全部缺省 */
const treeAriaProps = <T,>(
  runtime: CascaderRuntime<T>,
  branch: boolean,
  props: { depth?: number; expanded?: boolean; setSize?: number; posInSet?: number },
) => {
  if (runtime.mode !== "tree") return {};
  return {
    "aria-level": props.depth != null ? props.depth + 1 : undefined,
    "aria-setsize": props.setSize,
    "aria-posinset": props.posInSet,
    "aria-expanded": branch ? props.expanded === true : undefined,
  };
};

/** 行点击接管：禁用与分页行否决提交，不可选分支改写为导航或展开；叶子才放行给底座 */
const interceptRowClick = <T,>(
  event: ReactMouseEvent<HTMLElement> & VetoableEvent,
  runtime: CascaderRuntime<T>,
  node: CascaderNode<T>,
  state: { branch: boolean; selectable: boolean; disabled: boolean; more: boolean },
) => {
  if (state.disabled || state.more) {
    veto(event);
    if (state.more) advancePage(node, runtime);
    return;
  }
  if (state.branch && !state.selectable) {
    veto(event);
    if (runtime.mode === "tree") runtime.toggleExpanded(node.value);
    else runtime.navigate(node);
  }
};

/** drill/columns/tree 共用的选项行：包装 Item 并接管分支点击 */
const CascaderOptionRow = <T,>({
  node,
  runtime,
  depth,
  expanded,
  setSize,
  posInSet,
  showPath,
}: CascaderRowProps<T>) => {
  const branch = runtime.isBranch(node);
  const selectable = runtime.checkSelectable(node);
  const disabled = runtime.isDisabled(node);
  const more = isCascaderMoreNode(node as CascaderNode);

  const handleClick = (event: ReactMouseEvent<HTMLElement> & VetoableEvent) =>
    interceptRowClick(event, runtime, node, { branch, selectable, disabled, more });

  const selected = runtime.selectedValues.includes(node.value);
  const indeterminate = !selected && runtime.indeterminate.has(node.value);

  if (more) {
    return (
      <BaseCombobox.Item
        value={node}
        className={cn(cascaderRowVariants(), "justify-center text-xs text-muted-foreground")}
      >
        <MoreRowContent node={node} runtime={runtime} />
      </BaseCombobox.Item>
    );
  }

  return (
    <BaseCombobox.Item
      value={node}
      disabled={disabled}
      onClick={handleClick}
      data-slot="cascader-item"
      data-indeterminate={indeterminate || undefined}
      {...treeAriaProps(runtime, branch, { depth, expanded, setSize, posInSet })}
      className={cn(cascaderRowVariants(), "group/row")}
    >
      <CascaderRowContent
        node={node}
        runtime={runtime}
        depth={depth}
        expanded={expanded}
        showPath={showPath}
      />
    </BaseCombobox.Item>
  );
};
/** 返回上一层按钮：仅在 drill 模式且非根层时出现 */
const BackButton = <T,>({ runtime }: { runtime: CascaderRuntime<T> }) => {
  if (runtime.mode !== "drill" || runtime.path.length === 0) return null;
  return (
    <button
      type="button"
      aria-label={runtime.labels.back}
      onClick={() => runtime.popLevel()}
      className="inline-flex size-5.5 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring rtl:-scale-x-100"
    >
      <ChevronLeft aria-hidden="true" className="size-3.5" />
    </button>
  );
};

/** 键盘提示的书写方向：弹层内容每次打开重新挂载。
 *  用 ref 回调在挂载瞬间从根元素测量真实方向——这是「挂载时测量」的合法边界，
 *  不走高 lint 禁用的 effect setState */
const useHintDirection = <T,>(runtime: CascaderRuntime<T>) => {
  const [dir, setDir] = useState<"ltr" | "rtl">("ltr");
  const measureRef = useCallback(
    (element: HTMLDivElement | null) => {
      if (!element) return;
      const root = runtime.rootRef?.current;
      if (root) setDir(isCascaderRtl(root) ? "rtl" : "ltr");
    },
    [runtime.rootRef],
  );
  return { dir, measureRef };
};

/** 搜索输入行：层级键盘导航挂在输入框上 */
const CascaderInputRow = <T,>({ runtime }: { runtime: CascaderRuntime<T> }) => {
  const hintId = useId();
  const { dir, measureRef } = useHintDirection(runtime);
  if (runtime.props.searchable === false) return null;
  const parentLabel =
    runtime.scope === "global"
      ? undefined
      : runtime.levelKey
        ? runtime.index.byValue.get(runtime.levelKey)?.label
        : undefined;
  const placeholder =
    typeof runtime.labels.search === "function"
      ? runtime.labels.search(parentLabel)
      : runtime.labels.search;

  return (
    <div
      ref={measureRef}
      data-slot="cascader-input-row"
      className="flex h-9 shrink-0 items-center gap-1.5 border-0 border-b border-solid border-border/70 px-2.5 dark:border-white/8"
    >
      <BackButton runtime={runtime} />
      <Search aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground/80" />
      <BaseCombobox.Input
        data-slot="cascader-input"
        aria-label={
          typeof runtime.labels.search === "string"
            ? runtime.labels.search
            : runtime.labels.search(parentLabel)
        }
        placeholder={placeholder}
        aria-describedby={hintId}
        onKeyDown={(event) => handleCascaderKeyDown(event, runtime)}
        className="h-full w-full min-w-0 appearance-none border-0 bg-transparent p-0 text-sm text-foreground outline-none placeholder:text-muted-foreground"
      />
      <span id={hintId} className="sr-only">
        {runtime.labels.keyboardHint(runtime.mode, dir)}
      </span>
    </div>
  );
};

/** 面包屑：drill 模式专用，其余模式渲染 null */
const CascaderBreadcrumbBar = <T,>({ runtime }: { runtime: CascaderRuntime<T> }) => {
  if (runtime.mode !== "drill" || runtime.path.length === 0) return null;
  const chain = runtime.path
    .map((value) => runtime.index.byValue.get(value))
    .filter((node): node is NonNullable<typeof node> => node != null);

  return (
    <nav
      data-slot="cascader-breadcrumb"
      aria-label={`${runtime.labels.breadcrumbLabel}`}
      className="flex shrink-0 items-center gap-1 overflow-x-auto border-0 border-b border-solid border-border/70 px-2.5 py-1.5 text-xs dark:border-white/8"
    >
      <button
        type="button"
        onClick={() => runtime.navigateToDepth(0)}
        className={cascaderCrumbVariants()}
      >
        {runtime.labels.rootLevel}
      </button>
      {chain.map((node, index) => {
        const last = index === chain.length - 1;
        return (
          <span key={node.value} className="flex shrink-0 items-center gap-1">
            <ChevronRight
              aria-hidden="true"
              className="size-3 text-muted-foreground/60 rtl:-scale-x-100"
            />
            {last ? (
              <span aria-current="page" className="max-w-32 truncate font-medium text-foreground">
                {node.label}
              </span>
            ) : (
              <button
                type="button"
                onClick={() => runtime.navigateToDepth(index + 1)}
                className={cascaderCrumbVariants()}
              >
                <span className="truncate">{node.label}</span>
              </button>
            )}
          </span>
        );
      })}
    </nav>
  );
};

/** 加载、失败与空态：三态共用同一个出口 */
const CascaderEmptyState = <T,>({ runtime }: { runtime: CascaderRuntime<T> }) => {
  const state = runtime.levelState;
  if (state?.loading && runtime.levelRows.length === 0) {
    return (
      <div className="flex items-center justify-center gap-2 px-3 py-5 text-xs text-muted-foreground">
        <LoaderCircle
          aria-hidden="true"
          className="size-3.5 animate-spin motion-reduce:animate-none"
        />
        {runtime.labels.loading}
      </div>
    );
  }
  if (state?.error && runtime.levelRows.length === 0) {
    return (
      <div className="flex items-center justify-center gap-2 px-3 py-5 text-xs text-destructive">
        {runtime.labels.error}
        <button
          type="button"
          onClick={() => runtime.loader.retry(runtime.asyncKey)}
          className="inline-flex cursor-pointer items-center gap-1 rounded border-0 bg-transparent p-0 text-xs font-medium text-foreground underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
        >
          <RotateCw aria-hidden="true" className="size-3" />
          {runtime.labels.retry}
        </button>
      </div>
    );
  }
  return (
    <BaseCombobox.Empty className="px-3 py-5 text-center text-xs text-muted-foreground empty:hidden">
      {runtime.labels.empty}
    </BaseCombobox.Empty>
  );
};

/** 层级列表：drill 层、tree 铺平或搜索命中，共用一套行渲染 */
const CascaderListBox = <T,>({ runtime }: { runtime: CascaderRuntime<T> }) => {
  const isTree = runtime.mode === "tree";
  const rows = runtime.listItems;
  return (
    <BaseCombobox.List
      data-slot="cascader-list"
      className={cn(
        "p-1 outline-none empty:hidden",
        runtime.props.virtualized
          ? "overflow-hidden"
          : cn("overflow-y-auto overscroll-contain", CASCADER_LIST_HEIGHT_CLASS),
      )}
    >
      {runtime.props.virtualized ? (
        <CascaderVirtualRows runtime={runtime} />
      ) : (
        rows.map((node, rowIndex) => {
          // tree 模式 listItems 与 treeRows 同序同长（useDerivedRows 推导），按下标对位而非逐行查找
          const flat = isTree ? runtime.treeRows[rowIndex] : undefined;
          return (
            <CascaderOptionRow
              key={node.value}
              node={node}
              runtime={runtime}
              depth={flat?.depth}
              expanded={flat?.expanded}
              setSize={flat?.setSize}
              posInSet={flat?.posInSet}
              showPath={runtime.searching && runtime.scope !== "level"}
            />
          );
        })
      )}
    </BaseCombobox.List>
  );
};

/** 面板整体装配：输入行、面包屑、空态、列表、页脚与播报区 */
const CascaderPanelBody = <T,>({
  runtime,
  footer,
  listContent,
}: {
  runtime: CascaderRuntime<T>;
  footer?: React.ReactNode;
  listContent: React.ReactNode;
}) => (
  <div data-slot="cascader-panel" className="flex min-h-0 flex-col">
    <CascaderInputRow runtime={runtime} />
    <CascaderBreadcrumbBar runtime={runtime} />
    <CascaderEmptyState runtime={runtime} />
    {listContent}
    {footer}
    {/* 面板唯一的实时播报区：层级变化、命中数、拒绝与级联扫入都从这里宣布 */}
    <div data-slot="cascader-status" aria-live="polite" className="sr-only">
      {runtime.announcement}
    </div>
  </div>
);
/** 高亮行文本中与查询词匹配的子串 */
const CascaderHighlight = ({ text, query }: { text: string; query: string }) => {
  const needle = query.trim();
  if (!needle) return <>{text}</>;
  const index = text.toLocaleLowerCase().indexOf(needle.toLocaleLowerCase());
  if (index === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, index)}
      <mark className="rounded bg-signal/15 px-0.5 font-medium text-foreground dark:bg-signal/25 dark:text-info">
        {text.slice(index, index + needle.length)}
      </mark>
      {text.slice(index + needle.length)}
    </>
  );
};

/** 深度搜索命中行的路径标注：用祖先链区分同名叶子 */
const CascaderRowPath = <T,>({
  node,
  runtime,
}: {
  node: CascaderNode<T>;
  runtime: CascaderRuntime<T>;
}) => {
  const chain: CascaderNode<T>[] = [];
  const seen = new Set<string>([node.value]);
  let cursor = runtime.index.parentOf.get(node.value) ?? null;
  while (cursor != null && !seen.has(cursor)) {
    seen.add(cursor);
    const parent = runtime.index.byValue.get(cursor);
    if (!parent) break;
    chain.unshift(parent);
    cursor = runtime.index.parentOf.get(cursor) ?? null;
  }
  if (chain.length === 0) return null;
  return (
    <span
      data-slot="cascader-item-path"
      className="w-full truncate text-start text-xs text-muted-foreground"
    >
      {chain.map((entry) => entry.label).join(` ${runtime.labels.pathSeparator} `)}
    </span>
  );
};
interface VetoableEvent {
  preventBaseUIHandler?: () => void;
  stopPropagation: () => void;
}

const vetoCommit = (event: VetoableEvent) => {
  event.preventBaseUIHandler?.();
};

/** 多选勾选框：读取行的 data-selected / data-indeterminate 上色 */
const CascaderCheckbox = ({ indeterminate }: { indeterminate: boolean }) => (
  <span
    data-slot="cascader-item-checkbox"
    aria-hidden="true"
    className="inline-flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-solid border-input bg-transparent transition-colors duration-(--ui-duration-instant) group-data-selected/row:border-signal group-data-selected/row:bg-signal group-data-selected/row:text-signal-foreground group-data-indeterminate/row:border-signal group-data-indeterminate/row:bg-signal group-data-indeterminate/row:text-signal-foreground"
  >
    {indeterminate ? (
      <Minus aria-hidden="true" className="size-3 stroke-[2.75]" />
    ) : (
      <Check
        aria-hidden="true"
        className="size-3 stroke-[2.75] opacity-0 group-data-selected/row:opacity-100"
      />
    )}
  </span>
);

/** 行首状态圆点或自定义图标 */
const RowLeading = <T,>({ node }: { node: CascaderNode<T> }) => {
  if (node.icon) {
    return (
      <span
        aria-hidden="true"
        className="inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground group-data-highlighted/row:text-foreground"
      >
        {node.icon}
      </span>
    );
  }
  if (node.dot) {
    return <span aria-hidden="true" className={cascaderDotVariants({ dot: node.dot })} />;
  }
  return null;
};

interface RowPartProps<T> {
  node: CascaderNode<T>;
  runtime: CascaderRuntime<T>;
  branch: boolean;
}

/** 叶子行的选中勾；多选模式由行首复选框承担，这里不渲染。
 *  replay 行（多列回放列）不是底座的 Item，ItemIndicator 没有上下文，改用数据态直渲 */
const LeafIndicator = <T,>({
  runtime,
  replaySelected,
}: {
  runtime: CascaderRuntime<T>;
  replaySelected?: boolean;
}) => {
  if (runtime.multiple) return null;
  if (replaySelected != null) {
    return replaySelected ? (
      <Check aria-hidden="true" className="inline-flex size-3.5 shrink-0 stroke-[2.25] text-info" />
    ) : null;
  }
  return (
    <BaseCombobox.ItemIndicator className="inline-flex shrink-0 text-info">
      <Check aria-hidden="true" className="size-3.5 stroke-[2.25]" />
    </BaseCombobox.ItemIndicator>
  );
};

/** 分支行尾的 chevron：独立的导航点击目标，键盘路径由层级键承担 */
const BranchChevron = <T,>({
  node,
  runtime,
}: {
  node: CascaderNode<T>;
  runtime: CascaderRuntime<T>;
}) => {
  const handleChevronClick = (event: ReactMouseEvent<HTMLElement>) => {
    event.stopPropagation();
    vetoCommit(event);
    if (runtime.isDisabled(node)) return;
    runtime.navigate(node);
  };
  return (
    // oxlint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events -- 纯指示性导航目标；键盘路径由层级键承担
    <span
      data-slot="cascader-item-chevron"
      onClick={handleChevronClick}
      onMouseUp={(event) => {
        event.stopPropagation();
        vetoCommit(event);
      }}
      className="inline-flex size-4 cursor-pointer items-center justify-center rounded rtl:-scale-x-100"
    >
      <ChevronRight className="size-3.5" />
    </span>
  );
};

/** 分支尾缀：选中后代计数优先于子节点总数；chevron 是独立的导航目标 */
const RowTrailing = <T,>({
  node,
  runtime,
  branch,
  replaySelected,
}: RowPartProps<T> & {
  replaySelected?: boolean;
}) => {
  if (!branch) return <LeafIndicator runtime={runtime} replaySelected={replaySelected} />;
  const count = getCascaderCount(runtime.index, node);
  const selectedDescendants = runtime.selectedDescendants.get(node.value) ?? 0;
  const shown = runtime.multiple && selectedDescendants > 0 ? selectedDescendants : count;

  return (
    <span
      aria-hidden="true"
      className="ms-auto flex shrink-0 items-center gap-1 text-xs text-muted-foreground tabular-nums"
    >
      {shown > 0 && (
        <span data-selected-count={runtime.multiple && selectedDescendants > 0 ? "" : undefined}>
          {runtime.labels.itemCount(shown)}
        </span>
      )}
      {runtime.mode !== "tree" && <BranchChevron node={node} runtime={runtime} />}
    </span>
  );
};

/** 展开器图标的三态：加载中转圈、失败态重试、空闲态方向箭头 */
const ExpanderIcon = ({
  loading,
  error,
  expanded,
}: {
  loading: boolean;
  error: boolean;
  expanded: boolean;
}) => {
  if (loading)
    return (
      <LoaderCircle aria-hidden="true" className="size-4 animate-spin motion-reduce:animate-none" />
    );
  if (error) return <RotateCw aria-hidden="true" className="size-4" />;
  return (
    <ChevronRight
      aria-hidden="true"
      className={cn(
        "size-4 transition-transform duration-(--ui-duration-fast)",
        expanded ? "rotate-90" : "rtl:-scale-x-100",
      )}
    />
  );
};

/** 树模式展开器：行首的展开/收起目标；加载中与失败态替换图标 */
const TreeExpander = <T,>({ node, runtime, expanded }: RowPartProps<T> & { expanded: boolean }) => {
  const loadState = runtime.loader.loadStates.get(node.value);
  const disabled = runtime.isDisabled(node);

  const handleClick = (event: ReactMouseEvent<HTMLElement>) => {
    event.stopPropagation();
    vetoCommit(event);
    if (loadState?.error) {
      runtime.loader.retry(node.value);
      return;
    }
    if (disabled && !expanded) return;
    runtime.toggleExpanded(node.value);
  };

  return (
    // oxlint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events -- 纯指示性展开目标；键盘路径由树模式层级键承担
    <span
      data-slot="cascader-item-expander"
      aria-hidden="true"
      data-state={loadState?.error ? "error" : loadState?.loading ? "loading" : "idle"}
      onClick={handleClick}
      onMouseUp={(event) => {
        event.stopPropagation();
        vetoCommit(event);
      }}
      className={cn(
        "-ms-0.5 inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded",
        loadState?.error ? "text-destructive" : "text-muted-foreground",
      )}
    >
      <ExpanderIcon
        loading={loadState?.loading === true}
        error={loadState?.error === true}
        expanded={expanded}
      />
    </span>
  );
};

interface CascaderRowProps<T> {
  node: CascaderNode<T>;
  runtime: CascaderRuntime<T>;
  /** 树模式行的缩进深度与展开状态 */
  depth?: number;
  expanded?: boolean;
  /** 树模式行的兄弟位次语义：aria-setsize / aria-posinset */
  setSize?: number;
  posInSet?: number;
  /** 搜索命中行：显示祖先路径标注 */
  showPath?: boolean;
  /** 回放行（多列回放列）：行不是底座 Item，选中勾等部件按数据态直渲 */
  replay?: boolean;
}

/** 树模式行首缩进区：分支给展开器，叶子给对位空白 */
const TreeIndent = <T,>({
  node,
  runtime,
  branch,
  depth,
  expanded,
}: RowPartProps<T> & { depth: number; expanded: boolean }) => (
  <span
    aria-hidden="true"
    className="inline-flex shrink-0 items-center"
    style={{ paddingInlineStart: depth * 14 }}
  >
    {branch ? (
      <TreeExpander node={node} runtime={runtime} branch={branch} expanded={expanded} />
    ) : (
      <span aria-hidden="true" className="-ms-0.5 inline-flex size-4 shrink-0" />
    )}
  </span>
);

/** 默认标签文本：命中高亮 + 可选描述行 */
const RowLabelText = <T,>({
  node,
  runtime,
}: {
  node: CascaderNode<T>;
  runtime: CascaderRuntime<T>;
}) => (
  <>
    <span className="w-full truncate text-start font-medium">
      <CascaderHighlight text={node.label} query={runtime.query} />
    </span>
    {node.description && (
      <span className="w-full truncate text-start text-xs text-muted-foreground">
        {node.description}
      </span>
    )}
  </>
);

/** 多选复选框的门控：仅多选且行可勾选时出现 */
const RowCheckbox = <T,>({
  runtime,
  selectable,
  indeterminate,
}: {
  runtime: CascaderRuntime<T>;
  selectable: boolean;
  indeterminate: boolean;
}) => (runtime.multiple && selectable ? <CascaderCheckbox indeterminate={indeterminate} /> : null);

/** 树缩进的门控：仅树模式出现 */
const TreeIndentGate = <T,>({
  node,
  runtime,
  branch,
  depth,
  expanded,
}: RowPartProps<T> & { depth: number; expanded: boolean }) =>
  runtime.mode === "tree" ? (
    <TreeIndent node={node} runtime={runtime} branch={branch} depth={depth} expanded={expanded} />
  ) : null;

/** 行尾徽标：没有就不占位 */
const RowBadge = ({ badge }: { badge?: string }) =>
  badge ? (
    <span className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">
      {badge}
    </span>
  ) : null;

/** 单行内容（不含 Item 外壳）：多列回放行也复用它 */
const CascaderRowContent = <T,>({
  node,
  runtime,
  depth = 0,
  expanded = false,
  showPath = false,
  replay = false,
}: CascaderRowProps<T>) => {
  const branch = runtime.isBranch(node);
  const selectable = runtime.checkSelectable(node);
  const selected = runtime.selectedValues.includes(node.value);
  const indeterminate = !selected && runtime.indeterminate.has(node.value);
  const custom = runtime.renderLabel?.(node);

  return (
    <>
      <TreeIndentGate
        node={node}
        runtime={runtime}
        branch={branch}
        depth={depth}
        expanded={expanded}
      />
      <RowCheckbox runtime={runtime} selectable={selectable} indeterminate={indeterminate} />
      <RowLeading node={node} />
      <span className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
        {custom ?? <RowLabelText node={node} runtime={runtime} />}
        {showPath ? <CascaderRowPath node={node} runtime={runtime} /> : null}
      </span>
      <RowBadge badge={node.badge} />
      <RowTrailing
        node={node}
        runtime={runtime}
        branch={branch}
        replaySelected={replay ? selected : undefined}
      />
    </>
  );
};
type CascaderRuntime<T = unknown> = ReturnType<typeof useCascaderController<T>> &
  ReturnType<typeof buildCascaderActions<T>> & {
    /** 自定义行内容渲染，来自使用方 props */
    renderLabel?: (node: CascaderNode<T>) => ReactNode;
    /** 根元素引用：portal 里的输入框读书写方向时回溯到正常 DOM 树 */
    rootRef?: RefObject<HTMLDivElement | null>;
    /** hint/error 文本元素的 id：触发器用 aria-describedby 关联 */
    feedbackId?: string;
  };
/** 大小写折叠用 toLocaleLowerCase：土耳其语 İ/i 的映射否则永远配不上 */
const foldCascaderText = (text: string): string => text.toLocaleLowerCase();

const normalizeCascaderQuery = (query: string): string => foldCascaderText(query.trim());

/** 大小写不敏感的子串匹配，覆盖 label 与 keywords */
const matchesCascaderQuery = <T,>(node: CascaderNode<T>, normalized: string): boolean => {
  if (!normalized) return true;
  if (foldCascaderText(node.label ?? "").includes(normalized)) return true;
  if (node.keywords) {
    for (const keyword of node.keywords) {
      if (foldCascaderText(keyword).includes(normalized)) return true;
    }
  }
  return false;
};

/** 过滤单层，保持原顺序；查询为空时原样返回 */
const filterCascaderLevel = <T,>(
  nodes: readonly CascaderNode<T>[],
  query: string,
): CascaderNode<T>[] => {
  const normalized = normalizeCascaderQuery(query);
  if (!normalized) return nodes as CascaderNode<T>[];
  return nodes.filter((node) => matchesCascaderQuery(node, normalized));
};

/** 全树搜索，可选限制在 within 子孙范围内；深度优先序，默认上限 200 条 */
const searchCascaderDeep = <T,>(
  index: CascaderIndex<T>,
  query: string,
  options: { within?: string | null; limit?: number } = {},
): CascaderNode<T>[] => {
  const normalized = normalizeCascaderQuery(query);
  if (!normalized) return [];
  const { within = null, limit = 200 } = options;
  const results: CascaderNode<T>[] = [];

  for (const node of index.all) {
    if (results.length >= limit) break;
    if (!isSearchHit(index, node, normalized, within)) continue;
    results.push(node);
  }
  return results;
};

/** 深度搜索的单行命中判定：伪节点、查询词与范围三重门槛 */
const isSearchHit = <T,>(
  index: CascaderIndex<T>,
  node: CascaderNode<T>,
  normalized: string,
  within: string | null,
): boolean => {
  if (isCascaderMoreNode(node as CascaderNode)) return false;
  if (!matchesCascaderQuery(node, normalized)) return false;
  return within == null || isDescendantOf(index, node.value, within);
};

/** node 是否位于 ancestor 的子孙范围内（含自身） */
const isDescendantOf = <T,>(index: CascaderIndex<T>, value: string, ancestor: string): boolean => {
  if (value === ancestor) return true;
  const seen = new Set<string>([value]);
  let cursor = index.parentOf.get(value) ?? null;
  while (cursor != null && !seen.has(cursor)) {
    if (cursor === ancestor) return true;
    seen.add(cursor);
    cursor = index.parentOf.get(cursor) ?? null;
  }
  return false;
};

/** 树模式铺平可见行；分页伪节点计入 aria-setsize */
const flattenCascaderTree = <T,>(
  index: CascaderIndex<T>,
  expanded: ReadonlySet<string>,
  sentinels?: ReadonlySet<string>,
): CascaderFlatNode<T>[] => {
  const rows: CascaderFlatNode<T>[] = [];

  const walk = (nodes: readonly CascaderNode<T>[], parentKey: string, depth: number) => {
    const items = sentinels?.has(parentKey)
      ? [...nodes, createCascaderMoreNode(parentKey, nodes.length) as CascaderNode<T>]
      : nodes;
    const setSize = items.length;
    for (let i = 0; i < items.length; i += 1) {
      const node = items[i]!;
      const branch = !isCascaderMoreNode(node as CascaderNode) && isCascaderBranch(index, node);
      const isExpanded = branch && expanded.has(node.value);
      rows.push({ node, depth, branch, expanded: isExpanded, setSize, posInSet: i + 1 });
      if (isExpanded) walk(index.childrenOf.get(node.value) ?? [], node.value, depth + 1);
    }
  };

  walk(index.roots, CASCADER_ROOT_KEY, 0);
  return rows;
};

/** 折叠路径；省略号段仍携带被隐藏的节点 */
const collapseCascaderPath = <T,>(
  path: readonly CascaderNode<T>[],
  options: { maxSegments?: number; collapse?: CascaderCollapse } = {},
): CascaderPathSegment<T>[] => {
  const { maxSegments = 3, collapse = "middle" } = options;
  const asNodes = (nodes: readonly CascaderNode<T>[]): CascaderPathSegment<T>[] =>
    nodes.map((node) => ({ type: "node" as const, node }));

  if (collapse === "none" || maxSegments <= 0 || path.length <= maxSegments) return asNodes(path);

  if (collapse === "start") {
    const tail = path.slice(path.length - maxSegments);
    return [
      { type: "ellipsis", hidden: path.slice(0, path.length - maxSegments) },
      ...asNodes(tail),
    ];
  }

  const head = path.slice(0, 1);
  const tailCount = maxSegments - 1;
  const tail = path.slice(path.length - tailCount);
  const hidden = path.slice(1, path.length - tailCount);
  if (hidden.length === 0) return asNodes(path);
  return [...asNodes(head), { type: "ellipsis", hidden }, ...asNodes(tail)];
};
/**
 * 级联切换：把 value 连同已知子树一起选中或移出，再自底向上调和祖先。
 * 分支是否在选中集中，完全由「其可选已知子节点是否全部在」推导，无隐藏 checked 状态。
 */
/** 子树扫入或移出：只动可选节点，目标自身无条件动 */
const sweepSubtree = <T,>(
  next: Set<string>,
  subtree: readonly CascaderNode<T>[],
  value: string,
  select: boolean,
  isSelectable: (node: CascaderNode<T>) => boolean,
) => {
  if (subtree.length === 0) {
    if (select) next.add(value);
    else next.delete(value);
    return;
  }
  for (const node of subtree) {
    if (node.value !== value && !isSelectable(node)) continue;
    if (select) next.add(node.value);
    else next.delete(node.value);
  }
};

/** 祖先自底向上调和：可选已知子节点全部在选中集时分支才算选中 */
const reconcileAncestors = <T,>(
  index: CascaderIndex<T>,
  next: Set<string>,
  value: string,
  isSelectable: (node: CascaderNode<T>) => boolean,
) => {
  const seen = new Set<string>([value]);
  let cursor = index.parentOf.get(value) ?? null;
  while (cursor != null && !seen.has(cursor)) {
    seen.add(cursor);
    const parent = index.byValue.get(cursor);
    const selectableChildren = (index.childrenOf.get(cursor) ?? []).filter((child) =>
      isSelectable(child),
    );
    const full =
      selectableChildren.length > 0 &&
      selectableChildren.every((child) => next.has(child.value)) &&
      !!parent &&
      isSelectable(parent);
    if (full) next.add(cursor);
    else next.delete(cursor);
    cursor = index.parentOf.get(cursor) ?? null;
  }
};

const applyCascadeSelection = <T,>(
  index: CascaderIndex<T>,
  selected: readonly string[],
  value: string,
  select: boolean,
  isSelectable: (node: CascaderNode<T>) => boolean = () => true,
): string[] => {
  const next = new Set(selected);
  sweepSubtree(next, collectCascaderSubtree(index, value), value, select, isSelectable);
  reconcileAncestors(index, next, value, isSelectable);
  return Array.from(next);
};

/** 每个 value 之下有多少选中后代（不含自身）。从选中项向上走，避免逐行子树扫描 */
const getCascaderSelectedDescendants = <T,>(
  index: CascaderIndex<T>,
  selected: readonly string[],
): Map<string, number> => {
  const counts = new Map<string, number>();
  for (const value of selected) {
    const seen = new Set<string>([value]);
    let cursor = index.parentOf.get(value) ?? null;
    while (cursor != null && !seen.has(cursor)) {
      seen.add(cursor);
      counts.set(cursor, (counts.get(cursor) ?? 0) + 1);
      cursor = index.parentOf.get(cursor) ?? null;
    }
  }
  return counts;
};

/** 部分选中集合：有选中后代但自身不在选中集中的分支 */
const getCascaderIndeterminate = <T,>(
  index: CascaderIndex<T>,
  selected: readonly string[],
): Set<string> => {
  const counts = getCascaderSelectedDescendants(index, selected);
  const selectedSet = new Set(selected);
  const partial = new Set<string>();
  for (const [value, count] of counts) {
    if (count > 0 && !selectedSet.has(value)) partial.add(value);
  }
  return partial;
};
/** 受控/非受控通用状态：controlled 为 undefined 时走内部状态 */
const useControllable = <T,>(
  controlled: T | undefined,
  fallback: T,
  onChange?: (next: T) => void,
): [T, (next: T) => void] => {
  const [inner, setInner] = useState(fallback);
  const value = controlled !== undefined ? controlled : inner;
  const set = useCallback(
    (next: T) => {
      if (controlled === undefined) setInner(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [value, set];
};

/** 播报区：追加交替的不可见字符，保证相同文案连续两次也产生文本变化 */
const useAnnouncement = (): [string, (text: string) => void] => {
  const [message, setMessage] = useState({ text: "", seed: 0 });
  const announce = useCallback((text: string) => {
    setMessage((prev) => ({ text, seed: prev.seed + 1 }));
  }, []);
  return [message.text + (message.seed % 2 === 0 ? "" : "⁠"), announce];
};

/** 受控选中值归一化为数组：单选 null 为空数组 */
const controlledValues = <T,>(props: CascaderProps<T>): string[] | undefined => {
  if (props.value === undefined) return undefined;
  if (props.multiple) return props.value as string[];
  return props.value == null ? [] : [props.value as string];
};

/** 非受控初始选中值归一化为数组 */
const defaultValues = <T,>(props: CascaderProps<T>): string[] => {
  if (props.multiple) return (props.defaultValue as string[]) ?? [];
  return props.defaultValue ? [props.defaultValue as string] : [];
};

/** 索引装配：静态 items 建一次，异步分页按身份合并 */
const useCascaderIndex = <T,>(
  props: CascaderProps<T>,
  pages: Map<string, readonly CascaderNode<T>[]>,
) => {
  const baseIndex = useMemo(
    () => buildCascaderIndex(props.items, props.getParent),
    [props.items, props.getParent],
  );
  const index = useMemo(() => mergeCascaderIndex(baseIndex, pages), [baseIndex, pages]);
  return { baseIndex, index };
};

/** 全部受控/非受控状态对：开关、查询词、路径、展开集与选中值 */
const useCascaderControllables = <T,>(props: CascaderProps<T>) => {
  const [open, setOpen] = useControllable(
    props.open,
    props.defaultOpen ?? false,
    props.onOpenChange,
  );
  const [query, setQuery] = useControllable(
    props.inputValue,
    props.defaultInputValue ?? "",
    props.onInputValueChange,
  );
  const [path, setPath] = useControllable(props.path, props.defaultPath ?? [], props.onPathChange);
  const [expandedArr, setExpandedArr] = useControllable(
    props.expanded,
    props.defaultExpanded ?? [],
    props.onExpandedChange,
  );
  const [selectedValues, setSelectedValues] = useControllable<string[]>(
    controlledValues(props),
    defaultValues(props),
    undefined,
  );
  const expanded = useMemo(() => new Set(expandedArr), [expandedArr]);
  return {
    open,
    setOpen,
    query,
    setQuery,
    path,
    setPath,
    expanded,
    expandedArr,
    setExpandedArr,
    selectedValues,
    setSelectedValues,
  };
};

/** 打开或 inline 常驻时加载根层（仅当根层也是异步的） */
const useRootLevelLoad = <T,>(
  active: boolean,
  props: CascaderProps<T>,
  requestLevel: (key: string, node: null) => void,
) => {
  const { getChildren } = props;
  const itemCount = props.items?.length ?? 0;
  useEffect(() => {
    if (active && getChildren && itemCount === 0) requestLevel(CASCADER_ROOT_KEY, null);
  }, [active, getChildren, itemCount, requestLevel]);
};

/** 未加载选中值的路径解析：resolvePath 承诺的链按叶子 value 缓存，供回显与解析器使用 */
const useResolvedPaths = <T,>(
  props: CascaderProps<T>,
  index: ReturnType<typeof buildCascaderIndex<T>>,
  selectedValues: readonly string[],
) => {
  const [chains, setChains] = useState<ReadonlyMap<string, readonly CascaderNode<T>[]>>(new Map());
  const requestedRef = useRef(new Set<string>());

  useEffect(() => {
    const resolvePath = props.resolvePath;
    if (!resolvePath) return;
    let cancelled = false;
    for (const value of selectedValues) {
      if (index.byValue.has(value) || requestedRef.current.has(value)) continue;
      requestedRef.current.add(value);
      resolvePath(value)
        .then((chain) => {
          if (cancelled || chain.length === 0) return;
          setChains((prev) => new Map(prev).set(value, chain));
        })
        .catch(() => {
          // 解析失败静默回落为裸 value 回显；重试机会留给下一次值变化
          requestedRef.current.delete(value);
        });
    }
    return () => {
      cancelled = true;
    };
  }, [props.resolvePath, selectedValues, index.byValue]);

  // 扁平节点查找表：解析器直接按 value 命中链上任意节点
  const nodes = useMemo(() => {
    const flat = new Map<string, CascaderNode<T>>();
    for (const chain of chains.values()) {
      for (const node of chain) flat.set(node.value, node);
    }
    return flat;
  }, [chains]);

  return { chains, nodes };
};

const useCascaderController = <T = unknown,>(props: CascaderProps<T>) => {
  const labels = useMemo(() => mergeCascaderLabels(props.labels), [props.labels]);
  const mode = props.mode ?? "drill";
  const multiple = props.multiple === true;
  const cascade = multiple === true && props.cascade === true;
  // 级联勾选的本质是分支可选：cascade 开启时默认 any，否则默认只选叶子
  const selectable = props.selectable ?? (cascade ? "any" : "leaf");
  const max = multiple ? props.max : undefined;

  const controllables = useCascaderControllables(props);
  const { path } = controllables;

  const active = controllables.open || props.inline === true;
  const loader = useCascaderAsync<T>({ getChildren: props.getChildren, active });
  const { baseIndex, index } = useCascaderIndex(
    props,
    loader.pages as Map<string, readonly CascaderNode<T>[]>,
  );

  const [announcement, announce] = useAnnouncement();
  const [highlighted, setHighlighted] = useState<CascaderNode<T> | undefined>(undefined);

  const levelKey = path.length > 0 ? path[path.length - 1]! : null;
  const asyncKey = levelKey ?? CASCADER_ROOT_KEY;
  const levelNodes = useMemo(() => getCascaderChildren(index, levelKey), [index, levelKey]);

  useRootLevelLoad(active, props, loader.requestLevel);

  const { chains: resolvedChains, nodes: resolvedNodes } = useResolvedPaths(
    props,
    index,
    controllables.selectedValues,
  );

  return {
    labels,
    mode,
    multiple,
    selectable,
    cascade,
    max,
    ...controllables,
    index,
    baseIndex,
    levelKey,
    asyncKey,
    levelNodes,
    loader,
    resolvedChains,
    resolvedNodes,
    announcement,
    announce,
    highlighted,
    setHighlighted,
    props,
  };
};
/** 单选回显：完整路径折叠成分段，或仅叶子 */
const SingleValueText = <T,>({ runtime }: { runtime: CascaderRuntime<T> }) => {
  const first = runtime.selectedValues[0];
  if (first == null) {
    return (
      <span className="truncate text-muted-foreground">
        {runtime.props.placeholder ?? runtime.labels.placeholder}
      </span>
    );
  }
  if (runtime.props.display === "leaf") {
    return <span className="truncate font-medium">{runtime.resolveNode(first).label}</span>;
  }
  const chain = runtime.index.byValue.has(first)
    ? getCascaderPath(runtime.index, first)
    : [...(runtime.resolvedChains.get(first) ?? [])];
  const segments = collapseCascaderPath(chain, {
    maxSegments: runtime.props.maxSegments,
    collapse: runtime.props.collapse,
  });
  return (
    <span className="flex min-w-0 items-center gap-1 font-medium">
      {segments.map((segment, index) => (
        <span key={index} className="flex min-w-0 items-center gap-1">
          {index > 0 && (
            <span className="shrink-0 text-muted-foreground/70">
              {runtime.labels.pathSeparator}
            </span>
          )}
          {segment.type === "ellipsis" ? (
            <span className="shrink-0 text-muted-foreground">…</span>
          ) : (
            <span className="truncate">{segment.node.label}</span>
          )}
        </span>
      ))}
    </span>
  );
};

/** 一个可移除的选中芯片；移除键阻止冒泡，避免误触展开。
 *  移除走 commit 的切换路径：cascade 模式下连带子树扫出并调和祖先，
 *  不会在选中集里留下「父选子不选」的矛盾状态 */
const ValueChip = <T,>({
  node,
  runtime,
}: {
  node: CascaderNode<T>;
  runtime: CascaderRuntime<T>;
}) => (
  <span data-slot="cascader-chip" className={cascaderChipVariants()}>
    <span className="truncate">{node.label}</span>
    <button
      type="button"
      aria-label={runtime.labels.removeChip(node.label)}
      onClick={(event) => {
        event.stopPropagation();
        runtime.commit(node);
      }}
      onMouseDown={(event) => {
        event.preventDefault();
        event.stopPropagation();
      }}
      className="inline-flex size-3.5 shrink-0 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
    >
      <X aria-hidden="true" className="size-2.5 stroke-[2.5]" />
    </button>
  </span>
);

/** 芯片组容器：WAI-ARIA group 语义让 chipsLabel 可被暴露；fieldset 在触发器内会引入错误的表单联想 */
const ChipsGroup = ({ label, children }: { label: string; children: React.ReactNode }) => (
  // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- group 语义；fieldset 在触发器内引入错误的表单联想与默认样式
  <span role="group" className="flex min-w-0 flex-wrap items-center gap-1" aria-label={label}>
    {children}
  </span>
);

/** 多选回显：芯片、计数或逗号列表 */
const MultiValueContent = <T,>({ runtime }: { runtime: CascaderRuntime<T> }) => {
  const count = runtime.selectedValues.length;
  if (count === 0) {
    return (
      <span className="truncate text-muted-foreground">
        {runtime.props.placeholder ?? runtime.labels.placeholder}
      </span>
    );
  }
  if (runtime.props.display === "count") {
    return <span className="truncate font-medium">{runtime.labels.selectedCount(count)}</span>;
  }
  const nodes = runtime.selectedValues.map((value) => runtime.resolveNode(value));
  if (runtime.props.chips === false) {
    return (
      <span className="truncate font-medium">
        {nodes.map((node) => node.label).join(runtime.labels.listSeparator)}
      </span>
    );
  }
  return (
    <ChipsGroup label={runtime.labels.chipsLabel}>
      {nodes.map((node) => (
        <ValueChip key={node.value} node={node} runtime={runtime} />
      ))}
    </ChipsGroup>
  );
};

/** 清除按钮：清空全部选中并播报；阻止冒泡避免误触展开 */
const ClearButton = <T,>({ runtime }: { runtime: CascaderRuntime<T> }) => {
  if (
    runtime.props.clearable === false ||
    runtime.selectedValues.length === 0 ||
    runtime.props.disabled
  )
    return null;
  return (
    <button
      type="button"
      aria-label={runtime.labels.clearLabel}
      onClick={(event) => {
        event.stopPropagation();
        runtime.setSelectedValues([]);
        runtime.emitSelection([], null, "clear");
      }}
      onMouseDown={(event) => {
        event.preventDefault();
        event.stopPropagation();
      }}
      className={CASCADER_ACTION_BTN_CLASS}
    >
      <X aria-hidden="true" className="size-3.5" />
    </button>
  );
};

/** 触发器表面整体：inline 模式不渲染 */
const CascaderTriggerSurface = <T,>({ runtime }: { runtime: CascaderRuntime<T> }) => {
  if (runtime.props.inline) return null;
  const { disabled } = runtime.props;

  return (
    <BaseCombobox.Trigger
      render={<div />}
      nativeButton={false}
      tabIndex={disabled ? undefined : 0}
      aria-disabled={disabled || undefined}
      aria-label={runtime.props["aria-label"] ?? runtime.props.label}
      aria-describedby={
        runtime.props.error != null || runtime.props.hint != null ? runtime.feedbackId : undefined
      }
      data-slot="cascader-control"
      data-disabled={disabled || undefined}
      className={cn(
        cascaderControlVariants({
          variant: runtime.props.variant,
          size: runtime.props.size,
          radius: runtime.props.radius,
          invalid: Boolean(runtime.props.error),
        }),
        "cursor-pointer",
        runtime.props.className,
      )}
    >
      <span className="flex min-w-0 flex-1 items-center gap-1">
        {runtime.multiple ? (
          <MultiValueContent runtime={runtime} />
        ) : (
          <SingleValueText runtime={runtime} />
        )}
      </span>
      <span className="flex shrink-0 items-center gap-0.5">
        <ClearButton runtime={runtime} />
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-3.5 text-muted-foreground transition-transform duration-(--ui-duration-fast)",
            runtime.open && "rotate-180",
          )}
        />
      </span>
    </BaseCombobox.Trigger>
  );
};
const ROW_HEIGHT = 34;

/** 虚拟化窗口里的一行：绝对定位在总高度容器内；行高固定，全程用估计值不做实测 */
const VirtualPositionedRow = <T,>({
  virtual,
  node,
  runtime,
}: {
  virtual: VirtualItem;
  node: CascaderNode<T> | undefined;
  runtime: CascaderRuntime<T>;
}) => {
  if (!node) return null;
  const isTree = runtime.mode === "tree";
  // tree 模式 listItems 与 treeRows 同序同长（useDerivedRows 推导），按下标对位而非逐行查找
  const flat = isTree ? runtime.treeRows[virtual.index] : undefined;
  return (
    <div
      data-index={virtual.index}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        transform: `translateY(${virtual.start}px)`,
      }}
    >
      <CascaderOptionRow
        node={node}
        runtime={runtime}
        depth={flat?.depth}
        expanded={flat?.expanded}
        setSize={flat?.setSize}
        posInSet={flat?.posInSet}
        showPath={runtime.searching && runtime.scope !== "level"}
      />
    </div>
  );
};

const CascaderVirtualRows = <T,>({ runtime }: { runtime: CascaderRuntime<T> }) => {
  const [scrollEl, setScrollEl] = useState<HTMLDivElement | null>(null);
  const nodes = runtime.listItems;

  // oxlint-disable-next-line react/incompatible-library -- TanStack Virtual 返回非可记忆化 API；行随滚动重渲染本就是虚拟化的工作方式
  const virtualizer = useVirtualizer({
    count: nodes.length,
    getScrollElement: () => scrollEl,
    estimateSize: () => ROW_HEIGHT,
    overscan: 8,
    getItemKey: (index) => nodes[index]?.value ?? index,
    // 无测量环境（SSR/jsdom）的首屏视口估计；浏览器里 ResizeObserver 首次观测即纠正
    initialRect: { width: 320, height: 240 },
  });

  // 高亮滚动同步：底座的 virtualized 契约把滚动留给集成方。
  // 键盘高亮移出可视窗口时，窗口必须跟过去，否则高亮行未渲染也不可见。
  const highlightedValue = runtime.highlighted?.value;
  useEffect(() => {
    if (highlightedValue == null) return;
    const index = nodes.findIndex((node) => node.value === highlightedValue);
    if (index >= 0) virtualizer.scrollToIndex(index, { align: "auto" });
  }, [highlightedValue, nodes, virtualizer]);

  return (
    <div
      ref={setScrollEl}
      data-slot="cascader-virtual-scroll"
      className={cn("overflow-y-auto overscroll-contain", CASCADER_LIST_HEIGHT_CLASS)}
    >
      <div style={{ height: virtualizer.getTotalSize(), position: "relative" }}>
        {virtualizer.getVirtualItems().map((virtual) => (
          <VirtualPositionedRow
            key={virtual.key}
            virtual={virtual}
            node={nodes[virtual.index]}
            runtime={runtime}
          />
        ))}
      </div>
    </div>
  );
};
/** 字段标签文本：required 带星号；没有标签不渲染 */
const CascaderLabelText = ({ label, required }: { label?: string; required?: boolean }) =>
  label ? (
    <span
      data-slot="cascader-label"
      className="text-[13px] font-medium tracking-tight text-foreground"
    >
      {label}
      {required && <span className="ml-0.5 text-destructive">*</span>}
    </span>
  ) : null;

/** 标签与帮助/错误文本：与 Combobox 一致的外层 chrome */
const CascaderChrome = ({ id, hint, error }: { id: string; hint?: string; error?: string }) => {
  if (error) {
    return (
      <p id={id} role="alert" className="m-0 text-xs text-destructive">
        {error}
      </p>
    );
  }
  if (hint) {
    return (
      <p id={id} className="m-0 text-xs text-muted-foreground">
        {hint}
      </p>
    );
  }
  return null;
};

/** 弹层或内嵌面板的出口 */
const CascaderSurface = <T,>({ runtime }: { runtime: CascaderRuntime<T> }) => {
  const footer = <CascaderFooter runtime={runtime} />;
  const listContent =
    runtime.mode === "columns" ? (
      <CascaderColumnsView runtime={runtime} />
    ) : (
      <CascaderListBox runtime={runtime} />
    );

  if (runtime.props.inline) {
    return (
      <div
        data-slot="cascader-inline"
        className={cn(cascaderInlineVariants({ radius: runtime.props.radius }), "w-full")}
      >
        <CascaderPanelBody runtime={runtime} footer={footer} listContent={listContent} />
      </div>
    );
  }
  return <CascaderFloatingPanel runtime={runtime} footer={footer} listContent={listContent} />;
};

/** 浮动弹层：磨砂面板 + 定位器 */
const CascaderFloatingPanel = <T,>({
  runtime,
  footer,
  listContent,
}: {
  runtime: CascaderRuntime<T>;
  footer: React.ReactNode;
  listContent: React.ReactNode;
}) => (
  <BaseCombobox.Portal>
    <BaseCombobox.Positioner
      side="bottom"
      align="start"
      sideOffset={6}
      className="z-(--ui-z-popover) outline-none"
    >
      <BaseCombobox.Popup
        data-slot="cascader-popup"
        aria-label={runtime.labels.panelLabel}
        className={cascaderPopupVariants({ radius: runtime.props.radius })}
      >
        <CascaderPanelBody runtime={runtime} footer={footer} listContent={listContent} />
      </BaseCombobox.Popup>
    </BaseCombobox.Positioner>
  </BaseCombobox.Portal>
);

/** 底座的受控值载荷：多选数组或单选节点，选中值始终由我们的状态层驱动 */
const valuePayloadOf = <T,>(
  multiple: boolean,
  selectedValues: readonly string[],
  resolveNode: (value: string) => CascaderNode<T>,
) => {
  if (multiple) return selectedValues.map(resolveNode);
  return selectedValues[0] != null ? resolveNode(selectedValues[0]) : null;
};

/** 交互底座的接线：选中值始终由我们的状态层驱动，底座只管高亮与键盘交互 */
const CascaderComboboxRoot = <T,>({
  props,
  runtime,
  items,
}: {
  props: CascaderProps<T>;
  runtime: CascaderRuntime<T>;
  items: readonly CascaderNode<T>[];
}) => {
  const multiple = props.multiple === true;
  const closeOnSelect = props.closeOnSelect ?? true;
  const revealSelection = props.revealSelection ?? true;
  const searchScope = props.searchScope ?? "level";
  const valuePayload = valuePayloadOf(multiple, runtime.selectedValues, runtime.resolveNode);

  return (
    <BaseCombobox.Root
      multiple={multiple}
      items={items}
      filter={null}
      value={valuePayload as never}
      isItemEqualToValue={(a, b) => a?.value === b?.value}
      itemToStringLabel={(node: CascaderNode<T>) => node.label}
      inputValue={runtime.query}
      open={props.inline ? true : runtime.open}
      inline={props.inline}
      virtualized={props.virtualized}
      name={props.name}
      disabled={props.disabled}
      required={props.required}
      autoHighlight={false}
      onValueChange={(next, details) =>
        handleCascaderValueChange(runtime, closeOnSelect, next as never, details as never)
      }
      onInputValueChange={(value) => handleCascaderInputChange(runtime, searchScope, value)}
      onOpenChange={(nextOpen, details) =>
        handleCascaderOpenChange(runtime, revealSelection, nextOpen, details as never)
      }
      onItemHighlighted={(node) => runtime.setHighlighted(node as CascaderNode<T> | undefined)}
    >
      <CascaderTriggerSurface runtime={runtime} />
      <CascaderSurface runtime={runtime} />
    </BaseCombobox.Root>
  );
};

export const Cascader = <T = unknown,>(props: CascaderProps<T>) => {
  const base = useCascaderController(props);
  const derived = useDerivedRows(base, props);
  const actions = buildCascaderActions(base, derived);
  // 根元素始终在正常 DOM 树里：弹层 portal 脱离树后，书写方向要从这里读
  const rootRef = useRef<HTMLDivElement | null>(null);
  const feedbackId = useId();
  const runtime: CascaderRuntime<T> = {
    ...base,
    ...actions,
    renderLabel: props.renderLabel,
    rootRef,
    feedbackId,
  };

  return (
    <div ref={rootRef} data-slot="cascader" className="flex w-full flex-col gap-1.5 font-sans">
      <CascaderLabelText label={props.label} required={props.required} />
      <CascaderComboboxRoot props={props} runtime={runtime} items={derived.listItems} />
      <CascaderChrome id={feedbackId} hint={props.hint} error={props.error} />
    </div>
  );
};
