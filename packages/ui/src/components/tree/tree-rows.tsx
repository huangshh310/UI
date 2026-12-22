"use client";

/**
 * Tree 的行渲染层：递归渲染 TreeBranchRows，装配展开指示器（含加载态）、
 * 三态复选框、节点图标/徽章与加载失败的行内重试提示。
 */
import {
  TreeGroup,
  TreeItem,
  TreeItemCheckbox,
  TreeItemIndicator,
  TreeItemLabel,
} from "@ui-sdk/react/tree";
import { Check, ChevronRight, FileText, Folder, FolderOpen, Loader2, Minus } from "lucide-react";
import type { FailedMap } from "./tree-data.js";
import type { TreeDensity, TreeLabels, TreeNode, TreeSurface } from "./tree.types.js";
import {
  treeCheckboxClass,
  treeGroupVariants,
  treeRetryHintClass,
  treeRowVariants,
} from "./tree.variants.js";

export interface BranchContext {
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
      ? "inline-flex shrink-0 items-center text-muted-foreground group-data-[selected]:text-info"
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
          <span className="shrink-0 rounded-md bg-secondary px-1.5 py-0.5 font-mono text-[10px] leading-none text-muted-foreground group-data-[selected]:bg-card group-data-[selected]:text-foreground">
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

export function TreeBranchRows({ nodes, ctx }: { nodes: TreeNode[]; ctx: BranchContext }) {
  return (
    <>
      {nodes.map((node) => (
        <TreeRowEntry key={node.id} node={node} ctx={ctx} />
      ))}
    </>
  );
}
