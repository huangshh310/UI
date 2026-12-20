"use client";

import { FileManagerBlock } from "@matt-ui/motion";
import { useState } from "react";
import { MEDIA_FILES } from "./data";

export default function FileManagerBlockCompactDemo() {
  const [files, setFiles] = useState(MEDIA_FILES);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [log, setLog] = useState("");

  return (
    <div className="flex w-full flex-col items-center gap-2.5">
      <FileManagerBlock
        data={files}
        title="设计资产与归档包"
        description="点击上方目录卡片可即时按分类过滤，勾选后呼出反色悬浮操作栏。"
        variant="elevated"
        basketVariant="inverted"
        compact
        selectedIds={selectedIds}
        onSelectedIdsChange={setSelectedIds}
        onDeleteFiles={(ids) => {
          setFiles((prev) => prev.filter((f) => !ids.includes(f.id)));
          setLog(`已移除 ${ids.length} 个归档条目（${ids.join(", ")}）`);
        }}
      />
      <span aria-live="polite" className="font-mono text-xs text-muted-foreground">
        {log || `受控选中：${selectedIds.length} 项`}
      </span>
    </div>
  );
}
