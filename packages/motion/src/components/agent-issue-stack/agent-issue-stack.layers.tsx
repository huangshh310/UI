import { cn } from "@matt-ui/utils";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import { IssueCard, IssueStrip, type IssueViewConfig } from "./agent-issue-stack.card.js";
import type { AgentIssue } from "./agent-issue-stack.types.js";
import { issueSurface } from "./agent-issue-stack.variants.js";

interface IssueLayersProps {
  issues: readonly AgentIssue[];
  index: number;
  cycle: boolean;
  reduced: boolean;
  view: IssueViewConfig;
}

interface IssueSlideProps {
  issue: AgentIssue;
  label: string;
  offset: number;
  reduced: boolean;
  view: IssueViewConfig;
}

function StackLayer({ issue, label, offset, reduced, view }: IssueSlideProps) {
  const active = offset === 0;
  const present = useIsPresent();
  const visible = active && present;
  const resting = {
    y: -10 * offset,
    scale: 1 - offset * 0.05,
    opacity: [1, 0.85, 0.6, 0.35][offset],
  };
  const out = { y: 28, scale: 0.96, opacity: 0 };
  return (
    <motion.article
      aria-roledescription={view.labels.slideRoleDescription}
      aria-label={label}
      aria-hidden={!visible}
      className={cn(
        issueSurface,
        "inset-x-0 bottom-0 h-[164px] origin-top",
        active ? "shadow-md" : "pointer-events-none",
      )}
      initial={active ? out : { ...resting, opacity: 0 }}
      animate={resting}
      exit={active ? out : { opacity: 0 }}
      transition={
        reduced
          ? { duration: 0 }
          : { duration: 0.42, ease: [0.22, 1, 0.36, 1], opacity: { duration: 0.26 } }
      }
    >
      <motion.div
        initial={false}
        animate={{ opacity: active ? 1 : 0 }}
        transition={{ duration: reduced ? 0 : 0.22 }}
      >
        <IssueCard issue={issue} view={view} />
      </motion.div>
    </motion.article>
  );
}

function CycleLayer({ issue, label, offset, reduced, view }: IssueSlideProps) {
  const present = useIsPresent();
  const active = offset === 0;
  const outside = { y: offset > 0 ? -22 : 22, scale: 0.94, opacity: 0 };
  const fade = { duration: reduced ? 0 : 0.28 };
  return (
    <motion.article
      aria-roledescription={view.labels.slideRoleDescription}
      aria-label={label}
      aria-hidden={!active || !present}
      className={cn(
        issueSurface,
        active
          ? "inset-x-0 top-[52px] h-[164px] shadow-md"
          : "pointer-events-none inset-x-3.5 h-11",
        offset > 0 && "top-0",
        offset < 0 && "bottom-0",
      )}
      layout={!reduced}
      initial={outside}
      animate={{ y: 0, scale: 1, opacity: 1 }}
      exit={outside}
      transition={{ duration: reduced ? 0 : 0.64, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        className="absolute inset-x-0 top-0"
        initial={false}
        aria-hidden
        animate={{ opacity: active ? 0 : 1 }}
        transition={fade}
      >
        <IssueStrip issue={issue} />
      </motion.div>
      <motion.div initial={false} animate={{ opacity: active ? 1 : 0 }} transition={fade}>
        <IssueCard issue={issue} view={view} />
      </motion.div>
    </motion.article>
  );
}

function issueOffsets(count: number, cycle: boolean) {
  if (cycle) return count > 2 ? [-1, 1, 0] : [1, 0];
  return [3, 2, 1, 0].slice(Math.max(0, 4 - count));
}

export function IssueLayers({ issues, index, cycle, reduced, view }: IssueLayersProps) {
  const count = issues.length;
  const Layer = cycle ? CycleLayer : StackLayer;
  return (
    <div
      data-slot="agent-issue-stack-layers"
      className={cn(
        "relative isolate",
        cycle ? "h-[268px]" : count === 1 ? "h-[164px]" : "h-[194px]",
      )}
    >
      <AnimatePresence key={cycle ? "cycle" : "stack"} initial={false}>
        {issueOffsets(count, cycle).map((offset) => {
          const position = (index + offset + count) % count;
          const issue = issues[position]!;
          return (
            <Layer
              key={issue.id}
              label={view.labels.slideLabel(position + 1, count, issue.title)}
              issue={issue}
              offset={offset}
              reduced={reduced}
              view={view}
            />
          );
        })}
      </AnimatePresence>
    </div>
  );
}
