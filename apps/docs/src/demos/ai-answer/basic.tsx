"use client";

import { AiAnswer, type AiAnswerData } from "@matt-ui/motion";
import { useEffect, useState } from "react";
import { FOLLOW_UP_ANSWERS, HANGZHOU_OFFSITE_ANSWER } from "./data";

type StreamStage = "idle" | "reading" | "writing" | "stopped";

export default function AiAnswerBasicDemo() {
  const [current, setCurrent] = useState<AiAnswerData>(HANGZHOU_OFFSITE_ANSWER);
  const [run, setRun] = useState<{ stage: StreamStage; id: number }>({ stage: "idle", id: 0 });

  useEffect(() => {
    if (run.stage !== "reading") return;
    const activeId = run.id;
    const timer = window.setTimeout(() => {
      setRun((prev) => (prev.id === activeId ? { ...prev, stage: "writing" } : prev));
    }, 700);
    return () => window.clearTimeout(timer);
  }, [run.stage, run.id]);

  const startStream = (nextData: AiAnswerData) => {
    setCurrent(nextData);
    setRun((prev) => ({ stage: "reading", id: prev.id + 1 }));
  };

  const activeData: AiAnswerData =
    run.stage === "reading"
      ? { ...current, phase: "reading" }
      : run.stage === "writing"
        ? { ...current, phase: "writing" }
        : { ...current, phase: undefined };

  return (
    <div className="flex w-full flex-col items-center justify-center p-4">
      <AiAnswer
        key={run.id}
        data={activeData}
        streaming={run.stage === "reading"}
        animate={run.stage === "writing"}
        speed={38}
        onStop={() => setRun((prev) => ({ ...prev, stage: "stopped" }))}
        onRegenerate={() => startStream(current)}
        onFollowUp={(question) => {
          const next = FOLLOW_UP_ANSWERS[question] ?? HANGZHOU_OFFSITE_ANSWER;
          startStream(next);
        }}
      />
    </div>
  );
}
