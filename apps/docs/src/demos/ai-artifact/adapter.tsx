"use client";

import { AiArtifact, type AiArtifactTab } from "@matt-ui/ui";
import { useState } from "react";
import { GENERATED_FILE_RESPONSE, toArtifact } from "./data";

export default function AiArtifactAdapterDemo() {
  const [tab, setTab] = useState<AiArtifactTab>("code");
  const [message, setMessage] = useState("");
  return (
    <div className="grid w-full max-w-3xl gap-2">
      <AiArtifact
        title={GENERATED_FILE_RESPONSE.file.path.split("/").at(-1) ?? ""}
        versions={[`rev ${GENERATED_FILE_RESPONSE.revision}`]}
        data={GENERATED_FILE_RESPONSE}
        adapter={toArtifact}
        tab={tab}
        onTabChange={setTab}
        preview={
          <span className="inline-flex items-center gap-1.5 text-xs">
            <span className="size-2 rounded-full bg-success" />
            在线
          </span>
        }
        onCopy={() => setMessage("源码已复制")}
        onDownload={(code) => setMessage(`导出 ${code.length} 个字符`)}
        labels={{ preview: "Preview", code: "Source", copy: "Copy", download: "Export" }}
      />
      <output className="min-h-4 text-right text-xs text-muted-foreground">{message}</output>
    </div>
  );
}
