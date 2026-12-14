/**
 * CommitTrail 的纯函数：提交计数、消息分词与变更类型标签。
 */
import type {
  CommitTrailAuthor,
  CommitTrailBranch,
  CommitTrailKind,
} from "./commit-trail.types.js";

export const COMMIT_KIND_LABELS: Record<CommitTrailKind, string> = {
  feature: "Feature",
  fix: "Fix",
  refactor: "Refactor",
  docs: "Docs",
  release: "Release",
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

export const authorLabel = (author: CommitTrailAuthor): string =>
  `${author.name}${author.coauthor ? ` with ${author.coauthor}` : ""}`;
