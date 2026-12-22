"use client";

import { FoldersOverviewScreen } from "@matt-ui/ui";
import { useState } from "react";
import { FOLDERS_OVERVIEW_SAMPLE_DATA, FOLDERS_OVERVIEW_SHELL_DATA } from "./data";

export default function FoldersOverviewScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <FoldersOverviewScreen
        shell="inset"
        shellData={FOLDERS_OVERVIEW_SHELL_DATA}
        data={FOLDERS_OVERVIEW_SAMPLE_DATA}
        onCreateFolder={() => setLastEvent("触发新建文件夹流程")}
        onSelectFolder={(folder) =>
          setLastEvent(`打开文件夹：${folder.name}（${folder.fileCount} 份文件）`)
        }
        onUseTemplate={(template) => setLastEvent(`套用模板创建目录：${template.title}`)}
        onTabChange={(tab) => setLastEvent(`切换视图页签：${tab}`)}
        onSortByChange={(sortBy) => setLastEvent(`切换排序方式：${sortBy}`)}
        onViewModeChange={(mode) => setLastEvent(`切换展示模式：${mode}`)}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
