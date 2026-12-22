"use client";

/**
 * CommitTrail：一条蓝色轨迹串起分支上的提交。分支与提交由使用者经 data 提供（可经 adapter 转换），
 * 每行显示提交信息、变更类型与相对时间，点击展开作者、哈希、文件与增删行；
 * 合并提交展开后显示它带进来的子提交分支。
 */
import { cn } from "@matt-ui/utils";
import { useMemo } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { CommitTrailHeader } from "./commit-trail.header.js";
import { CommitTrailRow, type CommitTrailRowContext } from "./commit-trail.row.js";
import { useCommitTrailState } from "./commit-trail.state.js";
import type {
  CommitTrailBranch,
  CommitTrailCommit,
  CommitTrailData,
  CommitTrailLabels,
  CommitTrailProps,
} from "./commit-trail.types.js";
import { DEFAULT_COMMIT_TRAIL_LABELS } from "./commit-trail.utils.js";
import { commitTrailVariants } from "./commit-trail.variants.js";

const EMPTY_BRANCHES: CommitTrailBranch[] = [];
const EMPTY_COMMITS: CommitTrailCommit[] = [];

const TrailList = ({
  branchName,
  commits,
  context,
}: {
  branchName: string;
  commits: CommitTrailCommit[];
  context: CommitTrailRowContext;
}) => (
  <ol
    key={branchName}
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 纯滚动容器需要键盘聚焦
    tabIndex={0}
    aria-label={context.labels.log}
    className="relative m-0 min-h-0 flex-1 list-none overflow-y-auto overscroll-contain p-0 outline-none [scrollbar-width:thin] focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
  >
    {commits.map((commit, index) => (
      <CommitTrailRow key={commit.hash} commit={commit} isFirst={index === 0} context={context} />
    ))}
  </ol>
);

function nativeArticleProps<TSource>(props: CommitTrailProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    branch: _branch,
    defaultBranch: _defaultBranch,
    onBranchChange: _onBranchChange,
    onCopyHash: _onCopyHash,
    labels: _labels,
    className: _className,
    "aria-label": _ariaLabel,
    ...rest
  } = props;
  return rest;
}

function mergeCommitLabels(overrides?: Partial<CommitTrailLabels>): CommitTrailLabels {
  return {
    ...DEFAULT_COMMIT_TRAIL_LABELS,
    ...overrides,
    kinds: { ...DEFAULT_COMMIT_TRAIL_LABELS.kinds, ...overrides?.kinds },
  };
}

export function CommitTrail<TSource = CommitTrailData>(props: CommitTrailProps<TSource>) {
  const branches = useAdaptedData(props) ?? EMPTY_BRANCHES;
  const labels = useMemo(() => mergeCommitLabels(props.labels), [props.labels]);
  const { selected, count, branchNames, selectBranch } = useCommitTrailState(branches, props);
  const branchName = selected?.name ?? "";
  const commits = selected?.commits ?? EMPTY_COMMITS;
  const status = resolveDataStatus(props.status, commits.length === 0);
  const rowContext = useMemo<CommitTrailRowContext>(
    () => ({ branchNames, labels, onCopyHash: props.onCopyHash }),
    [branchNames, labels, props.onCopyHash],
  );

  return (
    <article
      {...nativeArticleProps(props)}
      data-slot="commit-trail"
      aria-label={props["aria-label"] ?? labels.trail(branchName || undefined)}
      className={cn(commitTrailVariants(), props.className)}
    >
      <CommitTrailHeader
        branches={branches}
        selected={branchName}
        count={status === "success" ? count : null}
        labels={labels}
        onSelect={selectBranch}
      />
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        className="m-2 flex-1"
      >
        <TrailList branchName={branchName} commits={commits} context={rowContext} />
      </DataState>
    </article>
  );
}
