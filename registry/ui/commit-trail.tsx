// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * CommitTrail：一条蓝色轨迹串起分支上的提交。分支与提交由使用者经 data 提供（可经 adapter 转换），
 * 每行显示提交信息、变更类型与相对时间，点击展开作者、哈希、文件与增删行；
 * 合并提交展开后显示它带进来的子提交分支。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { Menu, type MenuItemNode } from "@/components/ui/menu";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { Check, ChevronDown, Copy, FileText, GitBranch } from "lucide-react";
import { Fragment, type ComponentProps, useEffect, useId, useMemo, useRef, useState } from "react";

export const commitTrailVariants = cva(
  "@container flex max-h-[344px] min-w-0 w-full max-w-[440px] flex-col overflow-hidden rounded-xl bg-card p-2 pt-1 pb-2.5 font-sans text-[13px] leading-5 text-card-foreground shadow-xs ring-1 ring-border/70",
);

export const COMMIT_TRAIL_FOCUS =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const commitTrailRowVariants = cva(
  "relative flex h-8 min-w-0 w-full cursor-pointer items-center rounded-md px-2 text-left transition-colors duration-(--ui-duration-fast) hover:bg-secondary/40 aria-expanded:bg-secondary/40",
);

export const commitTrailSubRowVariants = cva(
  "relative flex h-6 min-w-0 w-full cursor-pointer items-center rounded-md pr-2 pl-[46px] text-left transition-colors duration-(--ui-duration-fast) hover:bg-secondary/40 aria-expanded:bg-secondary/40",
);

export const commitTrailKindVariants = cva(
  "ml-2 inline-flex h-5 shrink-0 items-center overflow-hidden rounded-md px-[7px] font-medium text-[11px] leading-none @max-[360px]:size-1.5 @max-[360px]:rounded-full @max-[360px]:bg-current @max-[360px]:p-0 @max-[360px]:text-[0px]",
  {
    variants: {
      kind: {
        feature: "bg-commit-feature/12 text-commit-feature",
        fix: "bg-commit-fix/12 text-commit-fix",
        refactor: "bg-commit-refactor/12 text-commit-refactor",
        docs: "bg-commit-docs/12 text-commit-docs",
        release: "bg-commit-release/12 text-commit-release",
      },
    },
    defaultVariants: { kind: "feature" },
  },
);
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

const CommitTrailHeader = ({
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
      <span className="shrink-0 pr-1 text-[12px] text-muted-foreground tabular-nums">
        {labels.commitCount(count)}
      </span>
    )}
  </div>
);
/** 像素风四芒星：智能体协作署名的轻量标记，和仓库内其他智能体组件一致 */
const AgentMark = () => (
  <svg aria-hidden="true" viewBox="0 0 12 12" className="size-2.5 shrink-0 text-info">
    <path
      fill="currentColor"
      d="M5 0h2v3h3v2H7v2h3v2H7v3H5V9H2V7h3V5H2V3h3V0Z"
      fillRule="evenodd"
    />
  </svg>
);

const CopyHash = ({
  hash,
  labels,
  onCopy,
}: {
  hash: string;
  labels: CommitTrailLabels;
  onCopy?: (hash: string) => void;
}) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const copy = () => {
    void navigator.clipboard?.writeText(hash).catch(() => undefined);
    onCopy?.(hash);
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setCopied(false);
      timerRef.current = null;
    }, 1500);
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? labels.hashCopied : labels.copyHash}
      title={copied ? labels.hashCopiedHint : labels.copyHashHint}
      className={cn(
        "relative grid size-5 shrink-0 cursor-pointer place-items-center rounded text-muted-foreground transition-colors before:absolute before:-inset-1.5 before:content-[''] hover:bg-secondary hover:text-foreground",
        COMMIT_TRAIL_FOCUS,
        copied && "text-success",
      )}
    >
      {copied ? (
        <Check aria-hidden="true" className="size-[13px]" strokeWidth={2.5} />
      ) : (
        <Copy aria-hidden="true" className="size-[13px]" strokeWidth={1.5} />
      )}
    </button>
  );
};

const AuthorLine = ({
  commit,
  labels,
}: {
  commit: CommitTrailCommit;
  labels: CommitTrailLabels;
}) => (
  <p className="m-0 flex flex-wrap items-center gap-1.5">
    <span className="text-foreground/80">{commit.author.name}</span>
    {commit.author.coauthor && (
      <>
        <span>{labels.coauthorWith}</span>
        <AgentMark />
        <span className="text-foreground/80">{commit.author.coauthor}</span>
      </>
    )}
    <span aria-hidden="true" className="text-muted-foreground">
      ·
    </span>
    <span>{commit.date}</span>
  </p>
);

const MetaLine = ({
  commit,
  labels,
  onCopyHash,
}: {
  commit: CommitTrailCommit;
  labels: CommitTrailLabels;
  onCopyHash?: (hash: string) => void;
}) => (
  <p className="m-0 flex flex-wrap items-center gap-x-1.5 gap-y-1">
    <code className="font-mono text-xs text-muted-foreground" title={commit.hash}>
      {commit.hash.slice(0, 7)}
    </code>
    <CopyHash hash={commit.hash} labels={labels} onCopy={onCopyHash} />
    <span aria-hidden="true" className="text-muted-foreground">
      ·
    </span>
    <span>{labels.files(commit.files)}</span>
    <span aria-hidden="true" className="text-muted-foreground">
      ·
    </span>
    <span className="inline-flex items-center gap-1 tabular-nums">
      <span className="text-success">+{commit.additions}</span>
      <span className="text-destructive">−{commit.deletions}</span>
    </span>
  </p>
);

const CommitTrailInfo = ({
  commit,
  open,
  nested = false,
  id,
  labels,
  onCopyHash,
}: {
  commit: CommitTrailCommit;
  open: boolean;
  nested?: boolean;
  id: string;
  labels: CommitTrailLabels;
  onCopyHash?: (hash: string) => void;
}) => (
  <div
    id={id}
    aria-hidden={!open}
    inert={!open}
    className={cn(
      "grid transition-[grid-template-rows] duration-(--ui-duration-normal) motion-reduce:transition-none",
      open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
    )}
  >
    <div className="overflow-hidden">
      <div
        className={cn(
          "grid gap-0.5 px-2.5 pt-0.5 pb-2.5 text-[12px] leading-4 text-muted-foreground",
          nested ? "pl-[46px]" : "pl-10",
        )}
      >
        <AuthorLine commit={commit} labels={labels} />
        <MetaLine commit={commit} labels={labels} onCopyHash={onCopyHash} />

        {commit.body && (
          <p className="m-0 max-w-[52ch] text-pretty text-[12px] leading-[17px] text-muted-foreground">
            {commit.body}
          </p>
        )}
      </div>
    </div>
  </div>
);
const CommitTrailKindPill = ({
  kind,
  labels,
}: {
  kind?: CommitTrailKind;
  labels: CommitTrailLabels;
}) =>
  kind ? (
    <span title={labels.kinds[kind]} className={commitTrailKindVariants({ kind })}>
      {labels.kinds[kind]}
    </span>
  ) : null;

const MessageToken = ({
  value,
  nested,
  isBranch,
}: {
  value: string;
  nested: boolean;
  isBranch: boolean;
}) => (
  <span
    data-slot="commit-trail-token"
    title={value}
    className={cn(
      "mx-px inline-flex h-[17px] max-w-full items-center gap-1 rounded-md bg-secondary px-1 align-[-2px] text-[11px] leading-none text-foreground/70",
      nested && "h-4",
    )}
  >
    {isBranch ? (
      <GitBranch aria-hidden="true" className="size-[11px] shrink-0" />
    ) : (
      <FileText aria-hidden="true" className="size-[11px] shrink-0" />
    )}
    <span className="truncate">{value}</span>
  </span>
);

const CommitTrailMessage = ({
  message,
  branchNames,
  nested = false,
}: {
  message: string;
  branchNames: ReadonlySet<string>;
  nested?: boolean;
}) => (
  <span data-slot="commit-trail-message" title={message.replace(/`/g, "")}>
    {parseCommitMessage(message).map((segment, index) =>
      segment.type === "text" ? (
        <span key={index}>{segment.value}</span>
      ) : (
        <Fragment key={index}>
          {" "}
          <MessageToken
            value={segment.value}
            nested={nested}
            isBranch={branchNames.has(segment.value)}
          />{" "}
        </Fragment>
      ),
    )}
  </span>
);
const WIRE_TOP = "M9 0 C9 8 21 6 21 14";
const WIRE_BOTTOM = "M21 0 C21 8 9 6 9 14";

const Wire = ({ path }: { path: string }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 28 14"
    className="block h-3.5 w-7 text-trail"
    fill="none"
    preserveAspectRatio="none"
  >
    <path d={path} stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const DoneMark = () => (
  <span className="grid size-4 place-items-center rounded-full bg-trail text-trail-foreground">
    <Check aria-hidden="true" className="size-2.5" strokeWidth={3} />
  </span>
);

const RunningMark = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    className="size-4 animate-spin [animation-duration:var(--ui-duration-slow)] motion-reduce:animate-none"
    fill="none"
  >
    <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeOpacity="0.12" strokeWidth="1.5" />
    <circle
      cx="8"
      cy="8"
      r="6.25"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeDasharray="10 30"
      strokeLinecap="round"
      pathLength={40}
    />
  </svg>
);

const Marker = ({ running }: { running: boolean }) => (
  <span
    aria-hidden="true"
    className="relative z-10 mr-3.5 grid size-[18px] shrink-0 place-items-center text-trail"
  >
    {running ? <RunningMark /> : <DoneMark />}
  </span>
);

const TimeOrStatus = ({
  commit,
  labels,
  compact = false,
}: {
  commit: CommitTrailCommit;
  labels: CommitTrailLabels;
  compact?: boolean;
}) =>
  commit.status === "running" ? (
    <span className={cn("ml-2 shrink-0 text-trail-strong", compact ? "text-[11px]" : "text-xs")}>
      {labels.committing}
    </span>
  ) : (
    <time
      className={cn(
        "ml-2 shrink-0 text-muted-foreground tabular-nums",
        compact ? "text-[11px]" : "text-xs",
      )}
    >
      {commit.time}
    </time>
  );

interface CommitTrailRowContext {
  branchNames: ReadonlySet<string>;
  labels: CommitTrailLabels;
  onCopyHash?: (hash: string) => void;
}

const SubRow = ({
  commit,
  context,
}: {
  commit: CommitTrailCommit;
  context: CommitTrailRowContext;
}) => {
  const [open, setOpen] = useState(Boolean(commit.defaultOpen));
  const detailsId = useId();
  const { branchNames, labels, onCopyHash } = context;
  const author = authorLabel(commit.author, labels);

  return (
    <li className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={detailsId}
        onClick={() => setOpen((value) => !value)}
        title={author}
        className={cn(commitTrailSubRowVariants(), COMMIT_TRAIL_FOCUS)}
      >
        <span
          aria-hidden="true"
          className="absolute top-1/2 left-[26.5px] size-[5px] -translate-y-1/2 rounded-full bg-trail"
        />
        <span className="min-w-0 flex-1 truncate text-[12px] leading-4 text-muted-foreground">
          <CommitTrailMessage message={commit.message} branchNames={branchNames} nested />
        </span>
        <TimeOrStatus commit={commit} labels={labels} compact />
        <span className="sr-only"> – {author}</span>
      </button>
      <CommitTrailInfo
        commit={commit}
        open={open}
        nested
        id={detailsId}
        labels={labels}
        onCopyHash={onCopyHash}
      />
    </li>
  );
};

const MergeGroup = ({
  id,
  open,
  commits,
  context,
}: {
  id: string;
  open: boolean;
  commits: CommitTrailCommit[];
  context: CommitTrailRowContext;
}) => (
  <div
    id={id}
    aria-hidden={!open}
    inert={!open}
    className={cn(
      "grid transition-[grid-template-rows] duration-(--ui-duration-normal) motion-reduce:transition-none",
      open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
    )}
  >
    <div className="overflow-hidden">
      <div className="relative bg-card">
        <span
          aria-hidden="true"
          className="absolute top-0 bottom-0 left-[29px] w-0.5 -translate-x-1/2 bg-trail"
        />
        <div className="absolute top-0 left-2">
          <Wire path={WIRE_TOP} />
        </div>
        <ul className="relative m-0 list-none px-0 pt-0.5 pb-3.5">
          {commits.map((commit) => (
            <SubRow key={commit.hash} commit={commit} context={context} />
          ))}
        </ul>
        <div className="absolute bottom-0 left-2">
          <Wire path={WIRE_BOTTOM} />
        </div>
      </div>
    </div>
  </div>
);

const RowSegments = ({ isFirst }: { isFirst: boolean }) => (
  <>
    {!isFirst && (
      <span
        aria-hidden="true"
        className="absolute top-0 left-[17px] h-4 w-0.5 -translate-x-1/2 bg-trail"
      />
    )}
    <span
      aria-hidden="true"
      className="absolute top-4 bottom-0 left-[17px] w-0.5 -translate-x-1/2 bg-trail"
    />
  </>
);

const RowButton = ({
  commit,
  open,
  panelId,
  context,
  onToggle,
}: {
  commit: CommitTrailCommit;
  open: boolean;
  panelId: string;
  context: CommitTrailRowContext;
  onToggle: () => void;
}) => {
  const isMerge = Boolean(commit.children?.length);
  const { branchNames, labels } = context;
  const author = authorLabel(commit.author, labels);

  return (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={panelId}
      onClick={onToggle}
      title={author}
      className={cn(commitTrailRowVariants(), COMMIT_TRAIL_FOCUS)}
    >
      <Marker running={commit.status === "running"} />
      <span className="min-w-0 flex-1 truncate text-muted-foreground">
        <CommitTrailMessage message={commit.message} branchNames={branchNames} />
      </span>
      {isMerge && (
        <ChevronDown
          aria-hidden="true"
          strokeWidth={1.5}
          className={cn(
            "ml-2 size-3 shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
            open && "rotate-180",
          )}
        />
      )}
      <CommitTrailKindPill kind={commit.kind} labels={labels} />
      <TimeOrStatus commit={commit} labels={labels} />
      <span className="sr-only">
        {" – "}
        {author}
        {isMerge ? ` · ${labels.mergedCommits(commit.children?.length ?? 0)}` : ""}
      </span>
    </button>
  );
};

const CommitTrailRow = ({
  commit,
  isFirst,
  context,
}: {
  commit: CommitTrailCommit;
  isFirst: boolean;
  context: CommitTrailRowContext;
}) => {
  const [open, setOpen] = useState(Boolean(commit.defaultOpen));
  const panelId = useId();
  const children = commit.children ?? [];
  const isMerge = children.length > 0;

  return (
    <li className="relative">
      <RowSegments isFirst={isFirst} />
      <RowButton
        commit={commit}
        open={open}
        panelId={panelId}
        context={context}
        onToggle={() => setOpen((value) => !value)}
      />
      {isMerge ? (
        <MergeGroup id={panelId} open={open} commits={children} context={context} />
      ) : (
        <CommitTrailInfo
          commit={commit}
          open={open}
          id={panelId}
          labels={context.labels}
          onCopyHash={context.onCopyHash}
        />
      )}
    </li>
  );
};
const resolveBranch = (branches: CommitTrailBranch[], name: string) =>
  branches.find((item) => item.name === name) ?? branches[0];

const useCommitTrailState = (
  branches: CommitTrailBranch[],
  { branch, defaultBranch, onBranchChange }: CommitTrailBaseProps,
) => {
  const [internalBranch, setInternalBranch] = useState(defaultBranch ?? branches[0]?.name ?? "");
  const selected = resolveBranch(branches, branch ?? internalBranch);
  const count = selected ? countCommits(selected) : 0;
  const branchNames = useMemo(() => new Set(branches.map((item) => item.name)), [branches]);

  const selectBranch = (name: string) => {
    if (branch === undefined) setInternalBranch(name);
    onBranchChange?.(name);
  };

  return { selected, count, branchNames, selectBranch };
};
const DEFAULT_COMMIT_TRAIL_LABELS: CommitTrailLabels = {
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
const countCommits = (branch: CommitTrailBranch): number =>
  branch.commits.reduce((total, commit) => total + 1 + (commit.children?.length ?? 0), 0);

type CommitMessageSegment = { type: "text"; value: string } | { type: "token"; value: string };

/** 把反引号包裹的分支名 / 文件名拆成可单独渲染的 token */
const parseCommitMessage = (message: string): CommitMessageSegment[] =>
  message
    .split(/(`[^`]+`)/g)
    .filter(Boolean)
    .map((part) =>
      part.startsWith("`") && part.endsWith("`")
        ? { type: "token" as const, value: part.slice(1, -1) }
        : { type: "text" as const, value: part },
    );

const authorLabel = (author: CommitTrailAuthor, labels: CommitTrailLabels): string =>
  `${author.name}${author.coauthor ? ` ${labels.coauthorWith} ${author.coauthor}` : ""}`;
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
