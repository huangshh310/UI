"use client";

import { AiArtifact } from "@matt-ui/ui";
import { TOKEN_SNIPPET } from "./data";

export default function AiArtifactCodeFirstDemo() {
  return (
    <AiArtifact
      className="w-full max-w-3xl"
      title="shadows.css"
      versions={["Token 配方"]}
      previewSurface="obsidian"
      defaultTab="code"
      data={TOKEN_SNIPPET}
      onDownload={() => {}}
      preview={
        <div className="flex w-full max-w-sm flex-col gap-2 rounded-xl border border-solid border-zinc-800 bg-zinc-900 p-4 text-zinc-100 shadow-lg">
          <span className="font-mono text-[11px] text-sky-300">--ui-shadow-md</span>
          <p className="m-0 text-xs leading-relaxed text-zinc-300">
            顶部 1px 物理高光叠加柔和底部扩散阴影，确保暗色曜石画布下的浮层层级清晰锐利。
          </p>
        </div>
      }
    />
  );
}
