"use client";

import { HandoffRequest } from "@matt-ui/motion";
import { useCallback, useState } from "react";
import { HANDOFF_RELAY_QUEUE } from "./data";

const TRANSITION_MS = 350;

const waitTransition = (ms: number) =>
  new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });

export default function HandoffRequestBasicDemo() {
  const [cursor, setCursor] = useState(0);
  const current = HANDOFF_RELAY_QUEUE[cursor % HANDOFF_RELAY_QUEUE.length]!;

  const handleTakeOver = useCallback(async () => {
    await waitTransition(TRANSITION_MS);
  }, []);

  const handleHandBack = useCallback(async () => {
    await waitTransition(TRANSITION_MS);
    setCursor((prev) => (prev + 1) % HANDOFF_RELAY_QUEUE.length);
  }, []);

  return (
    <div className="flex min-h-[180px] w-full items-center justify-center px-4 py-8">
      <HandoffRequest data={current} onTakeOver={handleTakeOver} onHandBack={handleHandBack} />
    </div>
  );
}
