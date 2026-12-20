"use client";

import { AgentFindings, type Finding } from "@matt-ui/motion";
import { Dialog } from "@matt-ui/ui";
import { useEffect, useState } from "react";
import { FINDING_ISSUES, FINDING_TASKS, REPLAY_FINISH, REPLAY_FRAMES } from "./data";

function useReplay(paused: boolean) {
  const [second, setSecond] = useState(12);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number;
    const sync = () => {
      window.clearInterval(timer);
      if (media.matches) {
        setSecond(REPLAY_FINISH);
        return;
      }
      if (!paused)
        timer = window.setInterval(
          () => setSecond((current) => (current + 1) % (REPLAY_FINISH + 5)),
          1000,
        );
    };
    sync();
    media.addEventListener("change", sync);
    return () => {
      window.clearInterval(timer);
      media.removeEventListener("change", sync);
    };
  }, [paused]);
  return REPLAY_FRAMES[Math.min(second, REPLAY_FINISH)]!;
}

export default function AgentFindingsBasic() {
  const [selected, setSelected] = useState<Finding>();
  const { data, now } = useReplay(!!selected);
  const issue = FINDING_ISSUES.find((item) => item.id === selected?.id);
  return (
    <>
      <AgentFindings data={data} now={now} className="max-w-[640px]" onOpen={setSelected} />
      {issue && (
        <Dialog
          open
          title={issue.title}
          description={`${FINDING_TASKS.find((task) => task.id === issue.agentId)?.name} · ${issue.location}`}
          size="sm"
          onOpenChange={(open) => {
            if (!open) setSelected(undefined);
          }}
        >
          <p className="m-0 text-sm leading-6 text-muted-foreground">{issue.detail}</p>
        </Dialog>
      )}
    </>
  );
}
