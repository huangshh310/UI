"use client";

import { ThinkingLoader } from "@matt-ui/motion";
import { AGENT_PHASES } from "./data";

export default function ThinkingLoaderClassic() {
  return (
    <div className="mx-auto flex w-full max-w-[30rem] flex-wrap items-center justify-center gap-4">
      <ThinkingLoader phases={AGENT_PHASES} loop size="sm" surface="classic" variant="pill" />
      <ThinkingLoader phases={["思考中"]} variant="minimal" />
      <ThinkingLoader
        done
        labels={{ done: (sec) => `思考完成 · ${sec}s` }}
        size="md"
        surface="classic"
        variant="plain"
      />
    </div>
  );
}
