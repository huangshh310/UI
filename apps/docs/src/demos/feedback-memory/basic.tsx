"use client";

import { FeedbackMemory, type MemoryFeedback, type MemoryRule } from "@matt-ui/ui";
import Notion from "@lobehub/icons/es/Notion";
import { RotateCcw } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { IntercomLogo, SlackLogo } from "@/demos/agent-mailroom/logos";

const inbox = { label: "Intercom", icon: <IntercomLogo /> };
const support = { label: "#support", icon: <SlackLogo /> };
const history: MemoryFeedback[] = [
  {
    id: "hello",
    text: "Use her name, not ‘Dear customer’",
    author: "Maya Chen",
    source: inbox,
    at: "Mon",
    rule: "greeting",
  },
  {
    id: "refund",
    text: "Don't promise a refund date",
    author: "Jonas Weber",
    source: inbox,
    at: "Tue",
    rule: "refunds",
  },
  {
    id: "names",
    text: "Again ‘Dear customer’ – use names",
    author: "Priya Raman",
    source: support,
    at: "Wed",
    rule: "greeting",
  },
];
const short: MemoryFeedback = {
  id: "brief",
  text: "Way too long, nobody reads this",
  author: "Maya Chen",
  source: support,
  at: "2h",
};
const mobile: MemoryFeedback = {
  id: "phone",
  text: "Replies should fit on a phone screen",
  author: "Jonas Weber",
  source: { label: "Tone guide", icon: <Notion size={12} /> },
  at: "now",
};
const learned: MemoryRule[] = [
  { id: "greeting", text: "Greet customers by first name", topic: "Tone", used: 41 },
  { id: "refunds", text: "Never promise refund dates", topic: "Refunds", used: 12 },
];
const suggestion: MemoryRule = {
  id: "length",
  text: "Keep replies under 120 words",
  topic: "Length",
  state: "new",
};
const pending = [...learned, suggestion];
const kept: MemoryRule[] = [...learned, { ...suggestion, state: "kept" }];
const first = [...history, { ...short, rule: "length" }];
const all = [...first, { ...mobile, rule: "length" }];
const frames = [
  { feedback: history, rules: learned, delay: 1100 },
  { feedback: [...history, short], rules: learned, delay: 2200 },
  { feedback: first, rules: pending, delay: 2200 },
  { feedback: [...first, mobile], rules: pending, delay: 2200 },
  { feedback: all, rules: pending, delay: 4200 },
  { feedback: all, rules: kept, delay: 2600 },
];
const ready = 4;
function useFeedbackReplay() {
  const root = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [frame, setFrame] = useState(ready);
  const [manual, setManual] = useState(false);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setFrame(motion.matches ? ready : 0);
      setManual(motion.matches);
    };
    update();
    motion.addEventListener("change", update);
    const observer = new IntersectionObserver(([entry]) => setVisible(!!entry?.isIntersecting));
    observer.observe(root.current!);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", update);
    };
  }, []);
  useEffect(() => {
    if (!visible || manual) return;
    const timer = window.setTimeout(
      () => setFrame((frame + 1) % frames.length),
      frames[frame]!.delay,
    );
    return () => clearTimeout(timer);
  }, [manual, visible, frame]);
  function takeOver() {
    setManual(true);
  }
  function reset() {
    setManual(true);
    setFrame(ready);
  }
  return { root, current: frames[frame]!, takeOver, reset };
}

export const FeedbackMemoryBasic = () => {
  const instanceId = useId();
  const { root, current, takeOver, reset } = useFeedbackReplay();
  const [decision, setDecision] = useState<"keep" | "forget">();
  const rules = decision === "keep" ? kept : decision === "forget" ? learned : current.rules;
  return (
    <div
      ref={root}
      className="relative mx-auto flex min-h-[392px] w-full min-w-0 max-w-[680px] items-center max-sm:-mx-6 max-sm:w-[calc(100%+3rem)] max-sm:shrink-0"
    >
      <FeedbackMemory
        aria-label={`Feedback memory ${instanceId}`}
        feedback={current.feedback}
        rules={rules}
        onFocusCapture={takeOver}
        onPointerOver={(e) => {
          if (e.target instanceof Element && e.target.closest("button")) takeOver();
        }}
        onKeep={() => {
          takeOver();
          setDecision("keep");
        }}
        onForget={() => {
          takeOver();
          setDecision("forget");
        }}
      />
      {decision && (
        <button
          type="button"
          onClick={() => {
            reset();
            setDecision(undefined);
          }}
          className="absolute top-full right-0 mt-2 inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-xs text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw aria-hidden size={12} />
          重新演示
        </button>
      )}
    </div>
  );
};
