// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Tree：遵循 ADR-001，由精确锁版本的 @ui-sdk/react/tree 驱动层级键盘导航与 ARIA 语义，
 * 支持 card / ghost 外观、compact / comfortable 密度、可切换缩进参考线、
 * 三态复选勾选（级联/独立策略）、受控展开与 hasChildren 分支的异步子节点加载。
 */

import { cn } from "@/lib/utils";
import {
  Tree as SdkTree,
  TreeGroup,
  TreeItem,
  TreeItemCheckbox,
  TreeItemIndicator,
  TreeItemLabel,
} from "@ui-sdk/react/tree";
import { cva } from "class-variance-authority";
import { Check, ChevronRight, FileText, Folder, FolderOpen, Loader2, Minus } from "lucide-react";
import { type ReactNode, type Ref, useCallback, useMemo, useState } from "react";

export const DEFAULT_TREE_LABELS: TreeLabels = {
  tree: "树形视图",
  empty: "空目录",
  loadFailed: "加载失败，点击重试",
};

export const treeRootVariants = cva("flex w-full flex-col gap-0.5 outline-none", {
  variants: {
    variant: {
      card: "rounded-2xl border border-solid border-border/80 bg-card p-2 shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-white/12",
      ghost: "rounded-xl bg-transparent p-1",
    },
    surface: {
      default: "",
      clean: "rounded-xl p-1.5 shadow-none",
      classic:
        "rounded-2xl p-2 shadow-[0_4px_16px_-6px_rgba(0,0,0,0.1)] dark:shadow-[0_6px_20px_-6px_rgba(0,0,0,0.5)]",
    },
  },
  defaultVariants: {
    variant: "card",
    surface: "default",
  },
});

export const treeRowVariants = cva(
  "group flex cursor-pointer items-center gap-1.5 rounded-lg px-2 font-sans text-foreground transition-colors duration-(--ui-duration-fast) outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-45 focus-visible:ring-2 focus-visible:ring-ring",
  {
    variants: {
      density: {
        compact: "h-7 text-xs",
        comfortable: "h-8 text-[13px]",
      },
      surface: {
        default:
          "hover:bg-accent/70 data-[selected]:bg-signal/10 data-[selected]:font-medium data-[selected]:text-foreground data-[selected]:ring-1 data-[selected]:ring-signal/25 dark:data-[selected]:bg-signal/18 dark:data-[selected]:ring-signal/35",
        clean:
          "h-7 rounded-md hover:bg-muted/60 data-[selected]:bg-muted data-[selected]:font-medium data-[selected]:text-foreground",
        classic:
          "h-8 rounded-lg hover:bg-muted/70 data-[selected]:bg-muted data-[selected]:font-medium data-[selected]:text-foreground",
      },
    },
    defaultVariants: {
      density: "comfortable",
      surface: "default",
    },
  },
);

export const treeGroupVariants = cva(
  "ml-3.5 overflow-hidden pl-2 transition-[height,border-color] duration-200 ease-[cubic-bezier(0.25,0.9,0.3,1)] motion-reduce:transition-none",
  {
    variants: {
      showGuides: {
        true: "border-l border-solid border-border/75 has-[>[data-slot=tree-item][aria-selected=true]]:border-foreground/35 dark:border-white/12 dark:has-[>[data-slot=tree-item][aria-selected=true]]:border-white/35",
        false: "",
      },
      surface: {
        default: "",
        clean: "ml-3.5 pl-2",
        classic: "ml-4 pl-2.5",
      },
    },
    defaultVariants: {
      showGuides: true,
      surface: "default",
    },
  },
);

/** 复选框容器：默认发丝边框，选中/半选时切换为信号色填充 */
export const treeCheckboxClass =
  "group/box inline-flex size-3.5 shrink-0 cursor-pointer items-center justify-center rounded-[3px] border border-solid border-input bg-background text-transparent transition-colors duration-(--ui-duration-fast) data-[checked]:border-signal data-[checked]:bg-signal data-[checked]:text-signal-foreground data-[indeterminate]:border-signal data-[indeterminate]:bg-signal data-[indeterminate]:text-signal-foreground data-[disabled]:cursor-not-allowed data-[disabled]:opacity-45 motion-reduce:transition-none dark:border-white/25 dark:bg-white/[0.04]";

/** 加载失败时的行内重试提示（点击整行或在行上按展开键重试） */
export const treeRetryHintClass =
  "ml-1 inline-flex shrink-0 cursor-pointer items-center gap-0.5 rounded-md bg-destructive/10 px-1.5 py-0.5 font-sans text-[10px] leading-none text-destructive transition-colors duration-(--ui-duration-fast) hover:bg-destructive/18 motion-reduce:transition-none dark:bg-destructive/20 dark:hover:bg-destructive/30";
export type TreeVariant = "card" | "ghost";

export type TreeSurface = "default" | "clean" | "classic";

export type TreeDensity = "compact" | "comfortable";

/**
 * 勾选回报的取值策略："leaf" 只列叶子、"trunk" 只列最外层全选分支、
 * "branch" 列所有全选项、"independent" 各项独立不级联。
 */
export type TreeCheckStrategy = "leaf" | "trunk" | "branch" | "independent";

/** 组件内部生成的全部文案 */
export interface TreeLabels {
  /** 未提供 ariaLabel 时树控件的无障碍名称 */
  tree: string;
  /** 空分支（children: []）展开时的占位文案 */
  empty: string;
  /** 懒加载分支失败时的行内提示；点击该行或在该行按展开键即重试 */
  loadFailed: string;
}

export interface TreeNode {
  id: string;
  label: string;
  icon?: ReactNode;
  /** 分支展开时可选替换图标（如打开的文件夹图标） */
  openIcon?: ReactNode;
  badge?: string;
  /** 行尾轻量辅助元信息（如文件大小、日期或数量），适合 clean / classic 表面 */
  meta?: string;
  disabled?: boolean;
  children?: TreeNode[];
  /** 标记为分支但子节点尚未加载，配合 loadChildren 异步拉取 */
  hasChildren?: boolean;
}

export interface TreeProps {
  /** 树形层级数据 */
  nodes: TreeNode[];
  /** 受控选中节点 id */
  value?: string | null;
  /** 初始选中节点 id */
  defaultValue?: string | null;
  /** 选中节点变化回调 */
  onValueChange?: (value: string | null) => void;
  /** 默认展开的分支 id 列表 */
  defaultExpanded?: string[];
  /** 受控展开的分支 id 列表，传入后展开状态由外部接管 */
  expanded?: string[];
  /** 展开状态变化回调 */
  onExpandedChange?: (expanded: string[]) => void;
  /** 是否为每项渲染三态复选框（与选中态相互独立），空格键切换焦点项 */
  checkable?: boolean;
  /** 受控勾选 id 列表，语义由 checkStrategy 决定 */
  checked?: string[];
  /** 初始勾选 id 列表，分支代表其全部后代 */
  defaultChecked?: string[];
  /** 勾选变化回调 */
  onCheckedChange?: (checked: string[]) => void;
  /** 勾选级联与回报策略 */
  checkStrategy?: TreeCheckStrategy;
  /**
   * 展开 hasChildren 且尚无子节点的分支时异步加载其子节点。
   * 加载中箭头替换为加载态，失败行内提示可点击重试；成功结果内部缓存。
   */
  loadChildren?: (nodeId: string) => Promise<TreeNode[]>;
  /** 容器外观：卡片容器或无边框侧栏模式 */
  variant?: TreeVariant;
  /** 视觉表面：default 保留原有信号色高亮，clean/classic 提供中性选中与分层缩进 */
  surface?: TreeSurface;
  /** 行高密度 */
  density?: TreeDensity;
  /** 是否显示层级缩进参考线 */
  showGuides?: boolean;
  /** 树控件无障碍名称，缺省为 labels.tree */
  ariaLabel?: string;
  /** 覆盖组件内部文案 */
  labels?: Partial<TreeLabels>;
  /** 自定义容器类名 */
  className?: string;
  /** React 19 自动透传的容器 ref */
  ref?: Ref<HTMLDivElement>;
}
type BehaviorProps = Pick<
  TreeProps,
  | "value"
  | "defaultValue"
  | "onValueChange"
  | "expanded"
  | "defaultExpanded"
  | "onExpandedChange"
  | "checkable"
  | "checked"
  | "defaultChecked"
  | "onCheckedChange"
>;

/**
 * 组装传给底座的 mode 与三组受控/回调 props：
 * 回调统一包装为单参调用，使用户签名不受底座 details 参数影响。
 */
function useTreeBehavior({
  value,
  defaultValue,
  onValueChange,
  expanded,
  defaultExpanded,
  onExpandedChange,
  checkable = false,
  checked,
  defaultChecked,
  onCheckedChange,
}: BehaviorProps) {
  const selectionFree = value === undefined && defaultValue === undefined && !onValueChange;
  const mode = checkable && selectionFree ? ("none" as const) : undefined;

  return useMemo(
    () => ({
      mode,
      sdkSelection: {
        value,
        defaultValue,
        onValueChange: (next: string | null) => onValueChange?.(next),
      },
      sdkExpansion: {
        expanded,
        defaultExpanded,
        onExpandedChange: (next: string[]) => onExpandedChange?.(next),
      },
      sdkChecking: {
        checkable,
        checked,
        defaultChecked,
        onCheckedChange: (next: string[]) => onCheckedChange?.(next),
      },
    }),
    [
      mode,
      value,
      defaultValue,
      onValueChange,
      expanded,
      defaultExpanded,
      onExpandedChange,
      checkable,
      checked,
      defaultChecked,
      onCheckedChange,
    ],
  );
}
/** key 为节点 id 的 null 原型字典，避免用户数据里的特殊 id 污染原型链 */
type LoadedChildrenMap = Record<string, TreeNode[]>;
type FailedMap = Record<string, true>;

/**
 * 将异步加载完成的子节点合并回节点树（递归处理嵌套懒加载分支），
 * 同时收集标记了 hasChildren 的分支 id，区分懒加载分支与静态分支。
 */
function mergeLoadedNodes(
  nodes: TreeNode[],
  cache: LoadedChildrenMap,
  lazyIds: Set<string>,
): TreeNode[] {
  return nodes.map((node) => {
    if (Object.hasOwn(cache, node.id)) {
      return { ...node, children: mergeLoadedNodes(cache[node.id] ?? [], cache, lazyIds) };
    }
    if (node.children) {
      return { ...node, children: mergeLoadedNodes(node.children, cache, lazyIds) };
    }
    if (node.hasChildren) {
      lazyIds.add(node.id);
    }
    return node;
  });
}

/**
 * 维护异步加载的子节点缓存与失败分支集合：
 * 静态分支（children 已在数据里）立即兑现，让底座直接展开而不进入加载态；
 * 懒加载分支失败时记录 failed 供行内重试提示，并向上抛出让底座标记 data-failed。
 */
function useLazyTreeNodes(nodes: TreeNode[], loadChildren?: TreeProps["loadChildren"]) {
  const [cache, setCache] = useState<LoadedChildrenMap>(() => Object.create(null));
  const [failed, setFailed] = useState<FailedMap>(() => Object.create(null));

  const { mergedNodes, lazyIds } = useMemo(() => {
    const ids = new Set<string>();
    return { mergedNodes: mergeLoadedNodes(nodes, cache, ids), lazyIds: ids };
  }, [nodes, cache]);

  const handleLoad = useCallback(
    (nodeId: string) => {
      if (!loadChildren || !lazyIds.has(nodeId) || Object.hasOwn(cache, nodeId)) {
        return undefined;
      }
      if (Object.hasOwn(failed, nodeId)) {
        setFailed((prev) => {
          const next = Object.assign(Object.create(null), prev) as FailedMap;
          delete next[nodeId];
          return next;
        });
      }
      return loadChildren(nodeId).then(
        (children) => {
          setCache((prev) => Object.assign(Object.create(null), prev, { [nodeId]: children }));
          return children;
        },
        (error: unknown) => {
          setFailed((prev) => Object.assign(Object.create(null), prev, { [nodeId]: true }));
          throw error;
        },
      );
    },
    [loadChildren, lazyIds, cache, failed],
  );

  return { mergedNodes, failed, handleLoad };
}
interface BranchContext {
  density: TreeDensity;
  surface: TreeSurface;
  labels: TreeLabels;
  showGuides: boolean;
  checkable: boolean;
  lazy: boolean;
  failed: FailedMap;
}

function TreeRowIndicator() {
  return (
    <TreeItemIndicator
      data-slot="tree-item-indicator"
      className="group/ind inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground transition-transform duration-(--ui-duration-fast) group-hover:text-foreground data-[expanded]:rotate-90 motion-reduce:transition-none"
    >
      <ChevronRight
        aria-hidden="true"
        focusable="false"
        className="size-3.5 group-data-[loading]/ind:hidden"
      />
      <Loader2
        aria-hidden="true"
        className="hidden size-3.5 animate-spin group-data-[loading]/ind:block motion-reduce:animate-none"
      />
    </TreeItemIndicator>
  );
}

function TreeRowCheckbox() {
  return (
    <TreeItemCheckbox data-slot="tree-item-checkbox" className={treeCheckboxClass}>
      <Check
        aria-hidden="true"
        className="hidden size-3 group-data-[checked]/box:block"
        strokeWidth={3}
      />
      <Minus
        aria-hidden="true"
        className="hidden size-3 group-data-[indeterminate]/box:block"
        strokeWidth={3}
      />
    </TreeItemCheckbox>
  );
}

function TreeRowContent({
  node,
  isBranch,
  surface,
}: {
  node: TreeNode;
  isBranch: boolean;
  surface: TreeSurface;
}) {
  const iconClass =
    surface === "default"
      ? "inline-flex shrink-0 items-center text-muted-foreground group-data-[selected]:text-signal"
      : "inline-flex shrink-0 items-center text-muted-foreground group-data-[selected]:text-foreground";
  const closedIcon =
    node.icon ?? (isBranch ? <Folder className="size-3.5" /> : <FileText className="size-3.5" />);
  const openIcon = isBranch ? (node.openIcon ?? <FolderOpen className="size-3.5" />) : null;
  return (
    <>
      <span aria-hidden="true" className={iconClass}>
        {isBranch ? (
          <>
            <span className="inline-flex group-aria-[expanded=true]/item:hidden">{closedIcon}</span>
            <span className="hidden group-aria-[expanded=true]/item:inline-flex">{openIcon}</span>
          </>
        ) : (
          closedIcon
        )}
      </span>
      <span className="flex min-w-0 flex-1 items-center justify-between gap-2">
        <span title={node.label} className="truncate">
          {node.label}
        </span>
        {node.meta && (
          <span className="max-w-[45%] shrink-0 truncate text-xs text-muted-foreground tabular-nums">
            {node.meta}
          </span>
        )}
        {!node.meta && node.badge && (
          <span className="shrink-0 rounded-md bg-secondary/85 px-1.5 py-0.5 font-mono text-[10px] leading-none text-muted-foreground dark:bg-white/[0.08]">
            {node.badge}
          </span>
        )}
      </span>
    </>
  );
}

function TreeGroupBody({ node, ctx }: { node: TreeNode; ctx: BranchContext }) {
  if (node.children && node.children.length > 0) {
    return <TreeBranchRows nodes={node.children} ctx={ctx} />;
  }
  if (Array.isArray(node.children) && node.children.length === 0 && !node.hasChildren) {
    return (
      <div data-slot="tree-empty" className="px-2 py-1 text-xs text-muted-foreground select-none">
        {ctx.labels.empty}
      </div>
    );
  }
  return null;
}

function TreeRowEntry({ node, ctx }: { node: TreeNode; ctx: BranchContext }) {
  const isBranch = Boolean(node.hasChildren || Array.isArray(node.children));
  const showRetry = ctx.lazy && Object.hasOwn(ctx.failed, node.id);
  return (
    <TreeItem value={node.id} disabled={node.disabled} className="group/item outline-none">
      <TreeItemLabel
        data-slot="tree-row"
        className={treeRowVariants({ density: ctx.density, surface: ctx.surface })}
      >
        {isBranch ? <TreeRowIndicator /> : <span aria-hidden="true" className="size-4 shrink-0" />}
        {ctx.checkable && <TreeRowCheckbox />}
        <TreeRowContent node={node} isBranch={isBranch} surface={ctx.surface} />
        {/* 行内提示是 treeitem 名称的一部分而非嵌套按钮：点击冒泡到整行、或在该行按展开键都会重新加载 */}
        {showRetry && (
          <span data-slot="tree-retry-hint" className={treeRetryHintClass}>
            {ctx.labels.loadFailed}
          </span>
        )}
      </TreeItemLabel>
      {isBranch && (
        <TreeGroup
          className={treeGroupVariants({ showGuides: ctx.showGuides, surface: ctx.surface })}
        >
          <TreeGroupBody node={node} ctx={ctx} />
        </TreeGroup>
      )}
    </TreeItem>
  );
}

function TreeBranchRows({ nodes, ctx }: { nodes: TreeNode[]; ctx: BranchContext }) {
  return (
    <>
      {nodes.map((node) => (
        <TreeRowEntry key={node.id} node={node} ctx={ctx} />
      ))}
    </>
  );
}
interface TreeSurfaceProps {
  mode: "none" | undefined;
  checkStrategy: TreeProps["checkStrategy"];
  loadChildren?: (nodeId: string) => Promise<unknown> | undefined;
  sdkSelection: Record<string, unknown>;
  sdkExpansion: Record<string, unknown>;
  sdkChecking: Record<string, unknown>;
  ariaLabel: string;
  variant: NonNullable<TreeProps["variant"]>;
  surface: TreeSurface;
  density: TreeDensity;
  className?: string;
  ref?: TreeProps["ref"];
  children: ReactNode;
}

/** 底座根节点的纯渲染层：受控分组透传与外观 data 属性装配 */
function TreeSurface({
  mode,
  checkStrategy,
  loadChildren,
  sdkSelection,
  sdkExpansion,
  sdkChecking,
  ariaLabel,
  variant,
  surface,
  density,
  className,
  ref,
  children,
}: TreeSurfaceProps) {
  return (
    <SdkTree
      ref={ref}
      aria-label={ariaLabel}
      mode={mode}
      checkStrategy={checkStrategy}
      loadChildren={loadChildren}
      {...sdkSelection}
      {...sdkExpansion}
      {...sdkChecking}
      data-slot="tree"
      data-variant={variant}
      data-surface={surface}
      data-density={density}
      className={cn(treeRootVariants({ variant, surface }), className)}
    >
      {children}
    </SdkTree>
  );
}

export const Tree = (props: TreeProps) => {
  const {
    nodes,
    checkable = false,
    checkStrategy,
    loadChildren,
    variant = "card",
    surface = "default",
    density = "comfortable",
    showGuides = true,
    ariaLabel,
    labels: labelsProp,
    className,
    ref,
  } = props;
  const labels = useMemo(() => ({ ...DEFAULT_TREE_LABELS, ...labelsProp }), [labelsProp]);
  const { mergedNodes, failed, handleLoad } = useLazyTreeNodes(nodes, loadChildren);
  const { mode, sdkSelection, sdkExpansion, sdkChecking } = useTreeBehavior(props);
  const ctx: BranchContext = {
    density,
    surface,
    labels,
    showGuides,
    checkable,
    lazy: Boolean(loadChildren),
    failed,
  };

  return (
    <TreeSurface
      mode={mode}
      checkStrategy={checkStrategy}
      loadChildren={loadChildren ? handleLoad : undefined}
      ariaLabel={ariaLabel ?? labels.tree}
      variant={variant}
      surface={surface}
      density={density}
      className={className}
      ref={ref}
      sdkSelection={sdkSelection}
      sdkExpansion={sdkExpansion}
      sdkChecking={sdkChecking}
    >
      <TreeBranchRows nodes={mergedNodes} ctx={ctx} />
    </TreeSurface>
  );
};
