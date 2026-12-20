"use client";

import { AgentConsensus } from "@matt-ui/ui";
import { useEffect, useState } from "react";
import { STORAGE_AGENTS, STORAGE_FIRST_ROUND, STORAGE_OPTIONS, STORAGE_VOTE_FRAMES } from "./data";

const LAST_FRAME = STORAGE_VOTE_FRAMES.length - 1;

export default function AgentConsensusBasic() {
  const [step, setStep] = useState(LAST_FRAME);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number;
    const play = (index: number) => {
      setStep(index);
      const delay = index === LAST_FRAME ? 4200 : index === STORAGE_FIRST_ROUND.length ? 1800 : 900;
      timer = window.setTimeout(() => play((index + 1) % STORAGE_VOTE_FRAMES.length), delay);
    };
    const sync = () => {
      clearTimeout(timer);
      if (media.matches) setStep(LAST_FRAME);
      else timer = window.setTimeout(() => play(0), 1000);
    };
    sync();
    media.addEventListener("change", sync);
    return () => {
      clearTimeout(timer);
      media.removeEventListener("change", sync);
    };
  }, []);

  return (
    <AgentConsensus
      className="max-w-[640px]"
      question="用户行为数据存在哪里？"
      data={{
        agents: STORAGE_AGENTS,
        options: STORAGE_OPTIONS,
        votes: STORAGE_VOTE_FRAMES[step]!,
        round: step > STORAGE_FIRST_ROUND.length ? 2 : 1,
      }}
    />
  );
}
