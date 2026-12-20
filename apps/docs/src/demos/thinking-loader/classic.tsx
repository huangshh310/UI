"use client";

import { ThinkingLoader } from "@matt-ui/motion";

export function ThinkingLoaderClassic() {
  return (
    <div className="mx-auto flex w-full max-w-[30rem] flex-wrap items-center justify-center gap-3">
      <ThinkingLoader
        phases={["规划工具调用…", "核对返回结果…", "生成最终结论…"]}
        size="sm"
        surface="classic"
        variant="pill"
      />
      <ThinkingLoader
        done
        doneLabel={(sec: number) => `思考完成 · ${sec}s`}
        size="md"
        surface="classic"
        variant="plain"
      />
    </div>
  );
}
