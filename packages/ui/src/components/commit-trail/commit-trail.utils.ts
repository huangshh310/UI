/**
 * CommitTrail 的默认文案与纯函数：提交计数、消息分词与作者署名。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  CommitTrailAuthor,
  CommitTrailBranch,
  CommitTrailLabels,
} from "./commit-trail.types.js";

export const DEFAULT_COMMIT_TRAIL_LABELS: CommitTrailLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "这个分支还没有提交",
  trail: (branch) => (branch ? `${branch} 提交轨迹` : "提交轨迹"),
  log: "提交记录",
  noBranch: "No branch",
  commitCount: (count) => `${count} commits`,
  switchBranch: (branch) => `切换分支：${branch}`,
  switchBranchHint: "切换分支",
  committing: "Committing",
  coauthorWith: "with",
  files: (count) => `${count} ${count === 1 ? "file" : "files"}`,
  mergedCommits: (count) => `${count} commits`,
  copyHash: "复制提交哈希",
  hashCopied: "已复制哈希",
  copyHashHint: "复制完整哈希",
  hashCopiedHint: "已复制",
  kinds: { feature: "Feature", fix: "Fix", refactor: "Refactor", docs: "Docs", release: "Release" },
};

/** 统计分支上的提交数，合并行的子提交一并计入 */
export const countCommits = (branch: CommitTrailBranch): number =>
  branch.commits.reduce((total, commit) => total + 1 + (commit.children?.length ?? 0), 0);

export type CommitMessageSegment =
  { type: "text"; value: string } | { type: "token"; value: string };

/** 把反引号包裹的分支名 / 文件名拆成可单独渲染的 token */
export const parseCommitMessage = (message: string): CommitMessageSegment[] =>
  message
    .split(/(`[^`]+`)/g)
    .filter(Boolean)
    .map((part) =>
      part.startsWith("`") && part.endsWith("`")
        ? { type: "token" as const, value: part.slice(1, -1) }
        : { type: "text" as const, value: part },
    );

export const authorLabel = (author: CommitTrailAuthor, labels: CommitTrailLabels): string =>
  `${author.name}${author.coauthor ? ` ${labels.coauthorWith} ${author.coauthor}` : ""}`;
