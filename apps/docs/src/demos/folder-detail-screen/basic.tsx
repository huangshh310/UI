"use client";

import { FolderDetailScreen } from "@matt-ui/ui";
import { useState } from "react";
import { FOLDER_DETAIL_SAMPLE_DATA, FOLDER_DETAIL_SHELL_DATA } from "./data";

export default function FolderDetailScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <FolderDetailScreen
        shell="inset"
        shellData={FOLDER_DETAIL_SHELL_DATA}
        data={FOLDER_DETAIL_SAMPLE_DATA}
        onNavigateBreadcrumb={(crumb) => setLastEvent(`面包屑跳转：${crumb.label}`)}
        onUploadFile={() => setLastEvent("打开本地文件上传选择器")}
        onCreateFile={() => setLastEvent("在当前文件夹内新建空白文档")}
        onOpenFile={(file) => setLastEvent(`打开文件预览：${file.name}（${file.sizeLabel}）`)}
        onFileAction={(file, actionId) => setLastEvent(`执行文件动作 [${actionId}]：${file.name}`)}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
