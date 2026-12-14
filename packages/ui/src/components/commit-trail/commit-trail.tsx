"use client";

/**
 * CommitTrail：一条蓝色轨迹串起分支上的提交。每行显示提交信息、变更类型与相对时间，
 * 点击展开作者、哈希、文件与增删行；合并提交展开后显示它带进来的子提交分支。
 */
import { cn } from "@matt-ui/utils";
import { GitCommitHorizontal } from "lucide-react";
import { CommitTrailHeader } from "./commit-trail.header.js";
import { CommitTrailRow } from "./commit-trail.row.js";
import type { CommitTrailBranch, CommitTrailProps } from "./commit-trail.types.js";
import { useCommitTrailState } from "./commit-trail.state.js";
import { commitTrailVariants } from "./commit-trail.variants.js";

const TrailList = ({
  branchName,
  commits,
  branchNames,
  onCopyHash,
}: {
  branchName: string;
  commits: CommitTrailBranch["commits"];
  branchNames: ReadonlySet<string>;
  onCopyHash?: (hash: string) => void;
}) => (
  <ol
    key={branchName}
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 纯滚动容器需要键盘聚焦
    tabIndex={0}
    aria-label="提交记录"
    className="relative m-0 min-h-0 flex-1 list-none overflow-y-auto overscroll-contain p-0 outline-none [scrollbar-width:thin] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
  >
    {commits.map((commit, index) => (
      <CommitTrailRow
        key={commit.hash}
        commit={commit}
        isFirst={index === 0}
        branchNames={branchNames}
        onCopyHash={onCopyHash}
      />
    ))}
  </ol>
);

const TrailEmpty = () => (
  <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 py-8 text-center">
    <span className="grid size-8 place-items-center rounded-full bg-secondary text-muted-foreground">
      <GitCommitHorizontal aria-hidden="true" className="size-4" />
    </span>
    <p className="m-0 text-[13px] text-muted-foreground">这个分支还没有提交</p>
  </div>
);

export const CommitTrail = ({
  branches,
  branch,
  defaultBranch,
  onBranchChange,
  onCopyHash,
  className,
  "aria-label": ariaLabel,
  ...articleProps
}: CommitTrailProps) => {
  const { selected, count, branchNames, selectBranch } = useCommitTrailState({
    branches,
    branch,
    defaultBranch,
    onBranchChange,
  });
  const trailLabel = ariaLabel ?? (selected ? `${selected.name} 提交轨迹` : "提交轨迹");

  return (
    <article
      {...articleProps}
      data-slot="commit-trail"
      aria-label={trailLabel}
      className={cn(commitTrailVariants(), className)}
    >
      <CommitTrailHeader
        branches={branches}
        selected={selected?.name ?? ""}
        count={count}
        onSelect={selectBranch}
      />
      {selected?.commits.length ? (
        <TrailList
          branchName={selected.name}
          commits={selected.commits}
          branchNames={branchNames}
          onCopyHash={onCopyHash}
        />
      ) : (
        <TrailEmpty />
      )}
    </article>
  );
};
