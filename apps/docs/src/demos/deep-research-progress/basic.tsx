"use client";

import { DeepResearchProgress, type DeepResearchProgressData } from "@matt-ui/motion";
import { useEffect, useState } from "react";
import { buildResearchData, READING_LIST } from "./data";

export default function DeepResearchProgressBasic() {
  const [count, advance] = useState(4);
  const [paused, pause] = useState(false);
  const [open, show] = useState(false);
  const [deeper, add] = useState<string[]>([]);
  const done = count === READING_LIST.length;

  useEffect(() => {
    if (paused || done || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => advance((n) => Math.min(n + 1, READING_LIST.length)), 3000);
    return () => clearInterval(timer);
  }, [paused, done]);

  const data = buildResearchData(count, deeper);

  return (
    <div className="grid w-full min-w-0 gap-3 max-sm:-mx-7 max-sm:w-[calc(100%+3.5rem)] max-sm:shrink-0">
      <DeepResearchProgress
        data={data}
        phase={done ? "done" : paused ? "stopped" : "running"}
        onStop={() => pause(true)}
        onDeeper={(id) => add((prev) => (prev.includes(id) ? prev : [...prev, id]))}
        onOpen={() => show((prev) => !prev)}
      />
      {open && <ReportText data={data} />}
      {paused && !done && (
        <button
          type="button"
          className="cursor-pointer justify-self-center rounded-md bg-card px-3 py-1 text-sm ring-1 ring-border"
          onClick={() => {
            pause(false);
            advance(count + 1);
          }}
        >
          继续研究
        </button>
      )}
    </div>
  );
}

function ReportText({ data }: { data: DeepResearchProgressData }) {
  return (
    <article className="rounded-lg bg-card p-4 text-sm ring-1 ring-border">
      <h3 className="m-0 mb-2 font-medium">{data.question}</h3>
      {data.sections.map((s) => (
        <p key={s.id} className="m-0 mb-1.5 text-muted-foreground">
          <strong className="text-foreground">{s.title}</strong> · {s.summary}。
          {data.sources
            .filter((t) => s.cites?.includes(t.id))
            .map((t) => t.quote)
            .join(" ")}
        </p>
      ))}
    </article>
  );
}
