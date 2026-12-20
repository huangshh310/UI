"use client";

import { BeliefTrail } from "@matt-ui/ui";
import { useEffect, useRef, useState } from "react";
import { BELIEF_TOPICS, type BeliefTopic } from "./data";

function Reading({ topic }: { topic: BeliefTopic }) {
  const ref = useRef<HTMLElement>(null);
  const { sources, question } = topic;
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let timer: number | undefined;
    const end = sources.length * 2;
    function update() {
      window.clearInterval(timer);
      if (media.matches) {
        setTick(end);
        return;
      }
      if (visible)
        timer = window.setInterval(() => {
          if (!ref.current?.matches(":focus-within")) setTick((t) => (t >= end + 5 ? 0 : t + 1));
        }, 800);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      update();
    });
    observer.observe(ref.current!);
    media.addEventListener("change", update);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", update);
      window.clearInterval(timer);
    };
  }, [sources]);
  const read = Math.floor(tick / 2);
  const shown = read >= sources.length ? sources : sources.slice(0, read);
  if (tick % 2 && read < sources.length) shown.push({ ...sources[read]!, belief: undefined });
  return (
    <BeliefTrail
      ref={ref}
      data={shown}
      question={question}
      expected={sources.length}
      agent={{ id: "researcher", name: "研究员" }}
    />
  );
}

export default function BeliefTrailBasic() {
  const [topic, setTopic] = useState(BELIEF_TOPICS[0]!);
  return (
    <div className="mx-auto grid w-full max-w-[620px] min-w-0 gap-5">
      <div className="mx-auto flex max-w-full flex-wrap justify-center rounded-lg bg-foreground/5 p-0.5">
        {BELIEF_TOPICS.map((t) => (
          <button
            type="button"
            key={t.name}
            aria-pressed={topic === t}
            onClick={() => setTopic(t)}
            className="h-6 cursor-pointer rounded-md border-0 bg-transparent px-2.5 text-xs whitespace-nowrap text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-card aria-pressed:text-card-foreground aria-pressed:shadow-xs"
          >
            {t.name}
          </button>
        ))}
      </div>
      <Reading key={topic.name} topic={topic} />
    </div>
  );
}
