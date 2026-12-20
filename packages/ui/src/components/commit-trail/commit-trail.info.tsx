"use client";

/**
 * CommitTrail 的提交详情：作者与协作署名、完整日期、可复制哈希、文件数与增删行。
 */
import { cn } from "@matt-ui/utils";
import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { CommitTrailCommit, CommitTrailLabels } from "./commit-trail.types.js";
import { COMMIT_TRAIL_FOCUS } from "./commit-trail.variants.js";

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
    <span aria-hidden="true" className="text-muted-foreground/40">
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
    <span aria-hidden="true" className="text-muted-foreground/40">
      ·
    </span>
    <span>{labels.files(commit.files)}</span>
    <span aria-hidden="true" className="text-muted-foreground/40">
      ·
    </span>
    <span className="inline-flex items-center gap-1 tabular-nums">
      <span className="text-success">+{commit.additions}</span>
      <span className="text-destructive">−{commit.deletions}</span>
    </span>
  </p>
);

export const CommitTrailInfo = ({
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
          "grid gap-0.5 px-2.5 pt-0.5 pb-2.5 text-[12px] leading-4 text-muted-foreground/85",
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
