"use client";

/**
 * CommitTrail 头部：分支菜单与提交计数。
 */
import { cn } from "@matt-ui/utils";
import { ChevronDown } from "lucide-react";
import { Menu } from "../menu/index.js";
import type { MenuItemNode } from "../menu/index.js";
import type { CommitTrailBranch, CommitTrailLabels } from "./commit-trail.types.js";
import { COMMIT_TRAIL_FOCUS } from "./commit-trail.variants.js";

const BranchMenu = ({
  branches,
  selected,
  labels,
  onSelect,
}: {
  branches: CommitTrailBranch[];
  selected: string;
  labels: CommitTrailLabels;
  onSelect: (name: string) => void;
}) => {
  const items: MenuItemNode[] = [
    {
      type: "radio-group",
      id: "commit-trail-branch",
      value: selected,
      onValueChange: onSelect,
      items: branches.map((branch) => ({
        id: `commit-trail-branch-${branch.name}`,
        label: branch.name,
        radioValue: branch.name,
      })),
    },
  ];

  return (
    <Menu
      align="start"
      className="min-w-40 rounded-lg shadow-sm backdrop-blur-none dark:shadow-sm"
      items={items}
      trigger={
        <button
          type="button"
          aria-label={labels.switchBranch(selected)}
          title={labels.switchBranchHint}
          className={cn(
            "-ml-2 inline-flex h-7 max-w-[60%] cursor-pointer items-center gap-1 rounded-md px-2 font-medium text-[13px] text-foreground transition-colors duration-(--ui-duration-fast) hover:bg-secondary",
            COMMIT_TRAIL_FOCUS,
          )}
        >
          <span className="truncate">{selected}</span>
          <ChevronDown
            aria-hidden="true"
            className="size-3 shrink-0 text-muted-foreground"
            strokeWidth={1.5}
          />
        </button>
      }
    />
  );
};

export const CommitTrailHeader = ({
  branches,
  selected,
  count,
  labels,
  onSelect,
}: {
  branches: CommitTrailBranch[];
  selected: string;
  /** 非成功态不展示提交数 */
  count: number | null;
  labels: CommitTrailLabels;
  onSelect: (name: string) => void;
}) => (
  <div
    data-slot="commit-trail-header"
    className="flex h-9 shrink-0 items-center justify-between gap-2 px-2"
  >
    {branches.length > 0 ? (
      <BranchMenu branches={branches} selected={selected} labels={labels} onSelect={onSelect} />
    ) : (
      <span className="pl-1 text-[13px] text-muted-foreground">{labels.noBranch}</span>
    )}
    {count !== null && (
      <span className="shrink-0 pr-1 text-[12px] text-muted-foreground/85 tabular-nums">
        {labels.commitCount(count)}
      </span>
    )}
  </div>
);
