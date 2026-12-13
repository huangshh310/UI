"use client";

import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState } from "react";
import { BenchAssistant, BenchPerson } from "./agent-workbench.agent.js";
import { BenchSelection } from "./agent-workbench.detail.js";
import { BenchFiles, BenchTools } from "./agent-workbench.resources.js";
import type { AgentWorkbenchProps } from "./agent-workbench.types.js";
import { agentWorkbenchVariants, benchMotion } from "./agent-workbench.variants.js";
import { BenchWires } from "./agent-workbench.wires.js";

function currentBenchStep(steps: NonNullable<AgentWorkbenchProps["steps"]>) {
  for (let i = steps.length - 1; i >= 0; i--) if (steps[i]?.running) return steps[i];
}
export function AgentWorkbench(input: AgentWorkbenchProps) {
  const {
    title = "智能体工作台",
    className,
    user,
    agent,
    steps = [],
    tools = [],
    files = [],
    reading,
    done = false,
    ...props
  } = input;
  const instance = useId();
  const [selected, select] = useState<string | null>(null);
  const control = useMemo(() => ({ selected, select }), [selected]);
  return (
    <section
      data-slot="agent-workbench"
      aria-label={`${title} ${instance}`}
      className={cn(agentWorkbenchVariants, className)}
      {...props}
    >
      <style>{benchMotion}</style>
      <BenchSelection.Provider value={control}>
        <BenchStage
          user={user}
          agent={agent}
          steps={steps}
          tools={tools}
          files={files}
          reading={reading}
          done={done}
        />
      </BenchSelection.Provider>
    </section>
  );
}
type BenchStageProps = Required<
  Pick<AgentWorkbenchProps, "user" | "agent" | "steps" | "files" | "tools" | "done">
> &
  Pick<AgentWorkbenchProps, "reading">;
function BenchStage(input: BenchStageProps) {
  const { user, agent, steps, files, tools, done, reading } = input;
  const current = done ? undefined : currentBenchStep(steps);
  return (
    <div className="relative grid min-w-0 grid-cols-1 gap-4 @min-[720px]:gap-16">
      <div
        className={cn(
          "grid min-w-0 grid-cols-1 items-center gap-4 @min-[720px]:gap-9",
          files.length
            ? "@min-[720px]:grid-cols-[1fr_1.45fr_1.1fr]"
            : "@min-[720px]:mx-auto @min-[720px]:w-full @min-[720px]:max-w-[580px] @min-[720px]:grid-cols-[1fr_1.45fr]",
        )}
      >
        <BenchPerson user={user} />
        <BenchAssistant agent={agent} tools={tools} steps={steps} current={current} done={done} />
        {files.length > 0 && <BenchFiles files={files} reading={done ? undefined : reading} />}
      </div>
      {tools.length > 0 && <BenchTools tools={tools} current={current} steps={steps} />}
      <BenchConnections tools={tools} hasFiles={!!files.length} active={current?.at} />
    </div>
  );
}
function BenchConnections({
  tools,
  hasFiles,
  active,
}: {
  tools: NonNullable<AgentWorkbenchProps["tools"]>;
  hasFiles: boolean;
  active?: string;
}) {
  const overflow = tools.length > 4 && tools.some((tool, i) => i >= 3 && tool.id === active);
  const layout = JSON.stringify([hasFiles, ...tools.map((t) => t.id)]);
  return <BenchWires key={layout} active={overflow ? "more:tools" : active} />;
}
