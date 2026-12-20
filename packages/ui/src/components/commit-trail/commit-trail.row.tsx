"use client";

/**
 * CommitTrail 的提交行：蓝色轨迹上的提交标记、单行信息、可展开详情，
 * 以及合并提交折叠进来的一小段分支轨迹与子提交。
 */
import { cn } from "@matt-ui/utils";
import { Check, ChevronDown } from "lucide-react";
import { useId, useState } from "react";
import type { CommitTrailCommit, CommitTrailLabels } from "./commit-trail.types.js";
import { CommitTrailInfo } from "./commit-trail.info.js";
import { CommitTrailKindPill, CommitTrailMessage } from "./commit-trail.message.js";
import { authorLabel } from "./commit-trail.utils.js";
import {
  COMMIT_TRAIL_FOCUS,
  commitTrailRowVariants,
  commitTrailSubRowVariants,
} from "./commit-trail.variants.js";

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
        "ml-2 shrink-0 text-muted-foreground/85 tabular-nums",
        compact ? "text-[11px]" : "text-xs",
      )}
    >
      {commit.time}
    </time>
  );

export interface CommitTrailRowContext {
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
        <span className="min-w-0 flex-1 truncate text-[12px] leading-4 text-muted-foreground/90">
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

export const CommitTrailRow = ({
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
