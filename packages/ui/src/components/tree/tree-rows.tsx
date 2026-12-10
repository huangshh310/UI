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
import { Check, ChevronRight, FileText, Folder, Loader2, Minus } from "lucide-react";
import type { FailedMap } from "./tree-data.js";
import type { TreeDensity, TreeNode } from "./tree.types.js";
import {
  treeCheckboxClass,
  treeGroupVariants,
  treeRetryHintClass,
  treeRowVariants,
} from "./tree.variants.js";

export interface BranchContext {
  density: TreeDensity;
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

function TreeRowContent({ node, isBranch }: { node: TreeNode; isBranch: boolean }) {
  return (
    <>
      <span
        aria-hidden="true"
        className="inline-flex shrink-0 items-center text-muted-foreground group-data-[selected]:text-signal"
      >
        {node.icon ??
          (isBranch ? <Folder className="size-3.5" /> : <FileText className="size-3.5" />)}
      </span>
      <span className="flex min-w-0 flex-1 items-center justify-between gap-2">
        <span className="truncate">{node.label}</span>
        {node.badge && (
          <span className="shrink-0 rounded-md bg-secondary/85 px-1.5 py-0.5 font-mono text-[10px] leading-none text-muted-foreground dark:bg-white/[0.08]">
            {node.badge}
          </span>
        )}
      </span>
    </>
  );
}

function TreeRowEntry({ node, ctx }: { node: TreeNode; ctx: BranchContext }) {
  const isBranch = Boolean(node.hasChildren || (node.children && node.children.length > 0));
  const showRetry = ctx.lazy && Object.hasOwn(ctx.failed, node.id);
  return (
    <TreeItem value={node.id} disabled={node.disabled} className="outline-none">
      <TreeItemLabel data-slot="tree-row" className={treeRowVariants({ density: ctx.density })}>
        {isBranch ? <TreeRowIndicator /> : <span aria-hidden="true" className="size-4 shrink-0" />}
        {ctx.checkable && <TreeRowCheckbox />}
        <TreeRowContent node={node} isBranch={isBranch} />
        {showRetry && (
          <button
            type="button"
            data-slot="tree-retry-hint"
            tabIndex={-1}
            className={treeRetryHintClass}
          >
            加载失败，点击重试
          </button>
        )}
      </TreeItemLabel>
      {isBranch && (
        <TreeGroup className={treeGroupVariants({ showGuides: ctx.showGuides })}>
          {node.children && node.children.length > 0 && (
            <TreeBranchRows nodes={node.children} ctx={ctx} />
          )}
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
