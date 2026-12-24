import { cn } from "@matt-ui/utils";
import { motion } from "motion/react";
import { splitAgentChildren } from "./run-inspector.a-model.js";
import { RunAgentCard, type RunAgentCardProps } from "./run-inspector.e-card.js";
import type { RunSpan } from "./run-inspector.types.js";

type SharedCardProps = Omit<RunAgentCardProps, "agent" | "folded" | "onToggleFold">;

function HorizontalSupervisorLink() {
  return (
    <div aria-hidden="true" className="hidden items-center @[780px]/ri:flex">
      <svg width="44" height="12" viewBox="0 0 44 12" fill="none" className="w-full">
        <line
          x1="0"
          y1="6"
          x2="44"
          y2="6"
          stroke="var(--ui-palette-blue)"
          strokeOpacity="0.45"
          strokeWidth="1.5"
          strokeDasharray="3 4"
        />
      </svg>
    </div>
  );
}

function ChildBranchConnectors({
  count,
  reducedMotion,
}: {
  count: number;
  reducedMotion: boolean;
}) {
  if (count <= 0) return null;
  const draw = reducedMotion ? false : { pathLength: 0, opacity: 0 };
  const transition = { duration: 0.42, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <div aria-hidden="true" className="hidden h-9 w-full @[780px]/ri:block">
      <svg
        viewBox="0 0 900 36"
        preserveAspectRatio="none"
        className="block h-full w-full overflow-visible"
      >
        <circle cx="450" cy="3" r="3" fill="var(--ui-palette-blue)" fillOpacity="0.65" />
        <motion.line
          x1="450"
          y1="6"
          x2="450"
          y2="36"
          stroke="var(--ui-palette-blue)"
          strokeOpacity="0.45"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
          initial={draw}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={transition}
        />
        {count >= 2 ? (
          <motion.path
            d="M 150 36 V 24 Q 150 18 158 18 H 742 Q 750 18 750 24 V 36"
            fill="none"
            stroke="var(--ui-palette-blue)"
            strokeOpacity="0.45"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
            initial={draw}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={transition}
          />
        ) : null}
      </svg>
    </div>
  );
}

export interface RunInspectorTreeProps extends SharedCardProps {
  run: RunSpan;
  supervisor?: RunSpan;
  folded: boolean;
  onToggleFold: () => void;
}

function TopTreeRow({
  run,
  supervisor,
  hasSubAgents,
  folded,
  onToggleFold,
  cardShared,
}: {
  run: RunSpan;
  supervisor?: RunSpan;
  hasSubAgents: boolean;
  folded: boolean;
  onToggleFold: () => void;
  cardShared: SharedCardProps;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 items-start gap-2.5",
        supervisor
          ? "@[780px]/ri:grid-cols-[minmax(0,1fr)_286px_44px_286px_minmax(0,1fr)] @[780px]/ri:gap-0"
          : "@[780px]/ri:grid-cols-[minmax(0,1fr)_292px_minmax(0,1fr)]",
      )}
    >
      <div className="hidden @[780px]/ri:block" aria-hidden="true" />
      <RunAgentCard
        {...cardShared}
        agent={run}
        folded={folded}
        onToggleFold={hasSubAgents ? onToggleFold : undefined}
      />
      {supervisor ? (
        <>
          <HorizontalSupervisorLink />
          <RunAgentCard {...cardShared} agent={supervisor} />
        </>
      ) : null}
    </div>
  );
}

export function RunInspectorTree(p: RunInspectorTreeProps) {
  const { subAgents } = splitAgentChildren(p.run);
  const { run, supervisor, folded, onToggleFold, ...cardShared } = p;

  return (
    <div data-ri-tree="" data-picking={p.selectedId ? "true" : undefined} className="flex flex-col">
      <TopTreeRow
        run={run}
        supervisor={supervisor}
        hasSubAgents={subAgents.length > 0}
        folded={folded}
        onToggleFold={onToggleFold}
        cardShared={cardShared}
      />
      {subAgents.length > 0 && !folded ? (
        <div data-ri-children="" className="mt-2.5 flex flex-col @[780px]/ri:mt-0">
          <ChildBranchConnectors count={subAgents.length} reducedMotion={p.reducedMotion} />
          <div className="grid grid-cols-1 gap-2.5 border-l border-palette-blue/35 pl-4 @[780px]/ri:grid-cols-3 @[780px]/ri:border-l-0 @[780px]/ri:pl-0">
            {subAgents.map((child) => (
              <RunAgentCard key={child.id} {...cardShared} agent={child} />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
