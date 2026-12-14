"use client";

import { ContextWindow, type ContextPart } from "@matt-ui/ui";
import { Asterisk } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const parts: ContextPart[] = [
  { id: "system", label: "System prompt", tokens: 4200, locked: true },
  { id: "tools", label: "Tools", tokens: 12800 },
  {
    id: "files",
    label: "Files",
    items: [
      { id: "schema", label: "schema.prisma", tokens: 9400 },
      { id: "billing", label: "billing.ts", tokens: 21300 },
      { id: "notes", label: "meeting-notes.md", tokens: 15400 },
    ],
  },
  { id: "chat", label: "Conversation", tokens: 108600, compact: true },
  { id: "memory", label: "Memory", tokens: 3900 },
];

const withoutSchema = parts.map((part) =>
  part.id === "files"
    ? { ...part, items: part.items?.filter((item) => item.id !== "schema") }
    : part,
);
const compacted = withoutSchema.map((part) =>
  part.id === "chat" ? { ...part, tokens: 30408, compact: false } : part,
);
const delays = [3000, 1500, 1200, 1400, 2700, 1800];

function useWindowReplay() {
  const root = useRef<HTMLDivElement>(null);
  const [session, setSession] = useState(0);
  const [frame, setFrame] = useState(0);
  const [visible, setVisible] = useState(false);
  const [manual, setManual] = useState(false);
  const [expanded, setExpanded] = useState<string[]>();
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const reduce = () => {
      if (motion.matches) setManual(true);
    };
    reduce();
    motion.addEventListener("change", reduce);
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(Boolean(entry?.isIntersecting)),
    );
    observer.observe(root.current!);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", reduce);
    };
  }, []);
  useEffect(() => {
    // 用户接管时，只让已经开始的压缩结束。
    if (!visible || (manual && frame !== 3)) return;
    const timer = window.setTimeout(() => setFrame((frame + 1) % delays.length), delays[frame]);
    return () => clearTimeout(timer);
  }, [frame, manual, visible]);
  const stop = () => setManual(true);
  function reset() {
    setManual(true);
    setExpanded([]);
    setFrame(0);
    setSession((id) => id + 1);
  }
  return { root, session, frame, stop, expanded, setExpanded, reset };
}

export const ContextWindowBasic = () => {
  const { root, session, frame, stop, expanded, setExpanded, reset } = useWindowReplay();
  return (
    <div
      ref={root}
      className="flex min-h-[450px] w-full min-w-0 max-w-[360px] items-start justify-center max-sm:-mx-5 max-sm:w-[calc(100%+2.5rem)] max-sm:shrink-0"
    >
      <ContextWindow
        key={session}
        onPointerEnter={stop}
        onFocusCapture={stop}
        onPointerDownCapture={stop}
        limit={200_000}
        model="atlas-sonnet-5-5"
        modelIcon={
          <Asterisk aria-hidden="true" size={12} strokeWidth={3} className="text-conflict" />
        }
        parts={frame >= 4 ? compacted : frame >= 2 ? withoutSchema : parts}
        expanded={expanded ?? (frame > 0 && frame < 5 ? ["files"] : [])}
        onExpandedChange={setExpanded}
        compacting={frame === 3 ? "chat" : undefined}
        action={{ label: "New chat", onClick: reset }}
      />
    </div>
  );
};
