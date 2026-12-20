/**
 * CommitTrail 的类型定义：一条分支上的提交轨迹，提交可以携带合并进来的子提交。
 */
import type { ComponentProps } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

/** 提交变更类型，对应右侧彩色标签 */
export type CommitTrailKind = "feature" | "fix" | "refactor" | "docs" | "release";

/** 提交状态；running 用旋转圆弧与「Committing」替代相对时间 */
export type CommitTrailStatus = "done" | "running";

/** 提交作者；coauthor 表示智能体协作作者 */
export interface CommitTrailAuthor {
  /** 显示名称 */
  name: string;
  /** 智能体或结对作者，提供后详情行显示「with」署名 */
  coauthor?: string;
}

/** 一条提交记录 */
export interface CommitTrailCommit {
  /** 完整提交哈希，详情中截断显示并提供复制 */
  hash: string;
  /** 单行提交信息，反引号包裹的分支名与文件名渲染为 chip */
  message: string;
  author: CommitTrailAuthor;
  /** 相对时间，例如 「11m」 */
  time: string;
  /** 详情中的绝对日期 */
  date: string;
  files: number;
  additions: number;
  deletions: number;
  kind?: CommitTrailKind;
  /** 提交状态，默认 done */
  status?: CommitTrailStatus;
  /** 详情中的提交正文 */
  body?: string;
  /** 初始展开状态，默认 false */
  defaultOpen?: boolean;
  /** 合并提交拉入的子提交；有值时该行可折叠展开，自身不再显示详情 */
  children?: CommitTrailCommit[];
}

/** 一条分支及其提交 */
export interface CommitTrailBranch {
  name: string;
  commits: CommitTrailCommit[];
}

/** 组件数据模型：分支列表，第一项作为默认分支 */
export type CommitTrailData = CommitTrailBranch[];

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface CommitTrailLabels extends DataStateLabels {
  /** 根节点默认无障碍名称；branch 为当前分支名 */
  trail: (branch: string | undefined) => string;
  /** 提交列表的无障碍名称 */
  log: string;
  /** 没有分支时头部的占位文案 */
  noBranch: string;
  commitCount: (count: number) => string;
  /** 分支菜单按钮的无障碍名称 */
  switchBranch: (branch: string) => string;
  switchBranchHint: string;
  /** 进行中提交替代相对时间的文案 */
  committing: string;
  /** 协作署名连接词 */
  coauthorWith: string;
  files: (count: number) => string;
  /** 合并提交可访问名称中的子提交数 */
  mergedCommits: (count: number) => string;
  copyHash: string;
  hashCopied: string;
  copyHashHint: string;
  hashCopiedHint: string;
  kinds: Record<CommitTrailKind, string>;
}

export interface CommitTrailBaseProps
  extends Omit<ComponentProps<"article">, "title">, DataStatusProps {
  /** 受控当前分支名 */
  branch?: string;
  /** 非受控初始分支名，默认第一项 */
  defaultBranch?: string;
  /** 切换分支时回调 */
  onBranchChange?: (branch: string) => void;
  /** 复制提交哈希后回调 */
  onCopyHash?: (hash: string) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<CommitTrailLabels>;
}

export type CommitTrailProps<TSource = CommitTrailData> = CommitTrailBaseProps &
  DataSourceProps<CommitTrailData, TSource>;
