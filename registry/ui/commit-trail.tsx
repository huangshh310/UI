// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * CommitTrail：一条蓝色轨迹串起分支上的提交。每行显示提交信息、变更类型与相对时间，
 * 点击展开作者、哈希、文件与增删行；合并提交展开后显示它带进来的子提交分支。
 */

import { Menu, type MenuItemNode } from "@/components/ui/menu";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { Check, ChevronDown, Copy, FileText, GitBranch, GitCommitHorizontal } from "lucide-react";
import { Fragment, type ComponentProps, useEffect, useId, useMemo, useRef, useState } from "react";

export const commitTrailVariants = cva(
  "@container flex max-h-[344px] min-w-0 w-full max-w-[440px] flex-col overflow-hidden rounded-xl bg-card p-2 pt-1 pb-2.5 font-sans text-[13px] leading-5 text-card-foreground shadow-xs ring-1 ring-border/70",
);

export const COMMIT_TRAIL_FOCUS =
  "outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring";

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

export interface CommitTrailProps extends Omit<ComponentProps<"article">, "title"> {
  /** 分支列表，第一项作为默认分支 */
  branches: CommitTrailBranch[];
  /** 受控当前分支名 */
  branch?: string;
  /** 非受控初始分支名，默认第一项 */
  defaultBranch?: string;
  /** 切换分支时回调 */
  onBranchChange?: (branch: string) => void;
  /** 复制提交哈希后回调 */
  onCopyHash?: (hash: string) => void;
}
const BranchMenu = ({
  branches,
  selected,
  onSelect,
}: {
  branches: CommitTrailBranch[];
  selected: string;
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
          aria-label={`切换分支：${selected}`}
          title="切换分支"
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
  onSelect,
}: {
  branches: CommitTrailBranch[];
  selected: string;
  count: number;
  onSelect: (name: string) => void;
}) => (
  <div className="flex h-9 shrink-0 items-center justify-between gap-2 px-2">
    {branches.length > 0 ? (
      <BranchMenu branches={branches} selected={selected} onSelect={onSelect} />
    ) : (
      <span className="pl-1 text-[13px] text-muted-foreground">No branch</span>
    )}
    <span className="shrink-0 pr-1 text-[12px] text-muted-foreground/85 tabular-nums">
      {count} commits
    </span>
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

const CopyHash = ({ hash, onCopy }: { hash: string; onCopy?: (hash: string) => void }) => {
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
      aria-label={copied ? "已复制哈希" : "复制提交哈希"}
      title={copied ? "已复制" : "复制完整哈希"}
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

const AuthorLine = ({ commit }: { commit: CommitTrailCommit }) => (
  <p className="m-0 flex flex-wrap items-center gap-1.5">
    <span className="text-foreground/80">{commit.author.name}</span>
    {commit.author.coauthor && (
      <>
        <span>with</span>
        <AgentMark />
        <span className="text-foreground/80">{commit.author.coauthor}</span>
      </>
    )}
    <span aria-hidden="true" className="text-muted-foreground/40">
      ·
    </span>
    <span>{commit.date}</span>
  </p>
);

const MetaLine = ({
  commit,
  onCopyHash,
}: {
  commit: CommitTrailCommit;
  onCopyHash?: (hash: string) => void;
}) => (
  <p className="m-0 flex flex-wrap items-center gap-x-1.5 gap-y-1">
    <code className="font-mono text-xs text-muted-foreground" title={commit.hash}>
      {commit.hash.slice(0, 7)}
    </code>
    <CopyHash hash={commit.hash} onCopy={onCopyHash} />
    <span aria-hidden="true" className="text-muted-foreground/40">
      ·
    </span>
    <span>
      {commit.files} {commit.files === 1 ? "file" : "files"}
    </span>
    <span aria-hidden="true" className="text-muted-foreground/40">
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
  onCopyHash,
}: {
  commit: CommitTrailCommit;
  open: boolean;
  nested?: boolean;
  id: string;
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
          "grid gap-0.5 px-2.5 pt-0.5 pb-2.5 text-[12px] leading-4 text-muted-foreground/85",
          nested ? "pl-[46px]" : "pl-10",
        )}
      >
        <AuthorLine commit={commit} />
        <MetaLine commit={commit} onCopyHash={onCopyHash} />
        {commit.body && (
          <p className="m-0 max-w-[52ch] text-pretty text-[12px] leading-[17px] text-muted-foreground">
            {commit.body}
          </p>
        )}
      </div>
    </div>
  </div>
);
const CommitTrailKindPill = ({ kind }: { kind?: CommitTrailKind }) =>
  kind ? (
    <span title={COMMIT_KIND_LABELS[kind]} className={commitTrailKindVariants({ kind })}>
      {COMMIT_KIND_LABELS[kind]}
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
  compact = false,
}: {
  commit: CommitTrailCommit;
  compact?: boolean;
}) =>
  commit.status === "running" ? (
    <span className={cn("ml-2 shrink-0 text-trail-strong", compact ? "text-[11px]" : "text-xs")}>
      Committing
    </span>
  ) : (
    <time
      className={cn(
        "ml-2 shrink-0 text-muted-foreground/85 tabular-nums",
        compact ? "text-[11px]" : "text-xs",
      )}
    >
      {commit.time}
    </time>
  );

const SubRow = ({
  commit,
  branchNames,
  onCopyHash,
}: {
  commit: CommitTrailCommit;
  branchNames: ReadonlySet<string>;
  onCopyHash?: (hash: string) => void;
}) => {
  const [open, setOpen] = useState(Boolean(commit.defaultOpen));
  const detailsId = useId();

  return (
    <li className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={detailsId}
        onClick={() => setOpen((value) => !value)}
        title={authorLabel(commit.author)}
        className={cn(commitTrailSubRowVariants(), COMMIT_TRAIL_FOCUS)}
      >
        <span
          aria-hidden="true"
          className="absolute top-1/2 left-[26.5px] size-[5px] -translate-y-1/2 rounded-full bg-trail"
        />
        <span className="min-w-0 flex-1 truncate text-[12px] leading-4 text-muted-foreground/90">
          <CommitTrailMessage message={commit.message} branchNames={branchNames} nested />
        </span>
        <TimeOrStatus commit={commit} compact />
        <span className="sr-only"> – {authorLabel(commit.author)}</span>
      </button>
      <CommitTrailInfo commit={commit} open={open} nested id={detailsId} onCopyHash={onCopyHash} />
    </li>
  );
};

const MergeGroup = ({
  id,
  open,
  commits,
  branchNames,
  onCopyHash,
}: {
  id: string;
  open: boolean;
  commits: CommitTrailCommit[];
  branchNames: ReadonlySet<string>;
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
            <SubRow
              key={commit.hash}
              commit={commit}
              branchNames={branchNames}
              onCopyHash={onCopyHash}
            />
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
  branchNames,
  onToggle,
}: {
  commit: CommitTrailCommit;
  open: boolean;
  panelId: string;
  branchNames: ReadonlySet<string>;
  onToggle: () => void;
}) => {
  const isMerge = Boolean(commit.children?.length);

  return (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={panelId}
      onClick={onToggle}
      title={authorLabel(commit.author)}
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
      <CommitTrailKindPill kind={commit.kind} />
      <TimeOrStatus commit={commit} />
      <span className="sr-only">
        {" – "}
        {authorLabel(commit.author)}
        {isMerge ? ` · ${commit.children?.length ?? 0} commits` : ""}
      </span>
    </button>
  );
};

const CommitTrailRow = ({
  commit,
  isFirst,
  branchNames,
  onCopyHash,
}: {
  commit: CommitTrailCommit;
  isFirst: boolean;
  branchNames: ReadonlySet<string>;
  onCopyHash?: (hash: string) => void;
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
        branchNames={branchNames}
        onToggle={() => setOpen((value) => !value)}
      />
      {isMerge ? (
        <MergeGroup
          id={panelId}
          open={open}
          commits={children}
          branchNames={branchNames}
          onCopyHash={onCopyHash}
        />
      ) : (
        <CommitTrailInfo commit={commit} open={open} id={panelId} onCopyHash={onCopyHash} />
      )}
    </li>
  );
};
const resolveBranch = (branches: CommitTrailBranch[], name: string) =>
  branches.find((item) => item.name === name) ?? branches[0];

const useCommitTrailState = ({
  branches,
  branch,
  defaultBranch,
  onBranchChange,
}: {
  branches: CommitTrailBranch[];
  branch?: string;
  defaultBranch?: string;
  onBranchChange?: (branch: string) => void;
}) => {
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
const COMMIT_KIND_LABELS: Record<CommitTrailKind, string> = {
  feature: "Feature",
  fix: "Fix",
  refactor: "Refactor",
  docs: "Docs",
  release: "Release",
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

const authorLabel = (author: CommitTrailAuthor): string =>
  `${author.name}${author.coauthor ? ` with ${author.coauthor}` : ""}`;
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
