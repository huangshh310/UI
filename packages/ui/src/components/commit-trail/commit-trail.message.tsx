"use client";

/**
 * CommitTrail 的提交信息：单行文本里的反引号 token 渲染为分支 / 文件 chip。
 */
import { cn } from "@matt-ui/utils";
import { FileText, GitBranch } from "lucide-react";
import { Fragment } from "react";
import type { CommitTrailKind, CommitTrailLabels } from "./commit-trail.types.js";
import { parseCommitMessage } from "./commit-trail.utils.js";
import { commitTrailKindVariants } from "./commit-trail.variants.js";

export const CommitTrailKindPill = ({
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

export const CommitTrailMessage = ({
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
