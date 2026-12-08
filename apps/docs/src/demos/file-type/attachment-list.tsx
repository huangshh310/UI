/**
 * 示例：附件列表——浅色页面搭配文件名、大小与下载操作，
 * 自定义 label 表达版本标记，自定义 icon 表达加密状态。
 */
"use client";

import { Button, FileType } from "@matt-ui/ui";
import { Download, Lock } from "lucide-react";

const FILES = [
  { name: "品牌指南 v3.pdf", size: "4.2 MB", type: "pdf", label: "V3" },
  { name: "财务预测.xlsx", size: "812 KB", type: "xlsx", locked: true },
  { name: "发布会录屏.mp4", size: "128 MB", type: "mp4" },
];

export default function FileTypeAttachmentDemo() {
  return (
    <div className="flex w-full max-w-md flex-col divide-y divide-border rounded-xl border border-solid border-border bg-card">
      {FILES.map(({ name, size, type, label, locked }) => (
        <div key={name} className="flex items-center gap-3 px-3.5 py-2.5">
          {locked ? (
            <FileType
              type={type}
              variant="light"
              icon={<Lock className="text-muted-foreground" />}
            />
          ) : (
            <FileType type={type} variant="light" label={label} />
          )}
          <div className="min-w-0 flex-1">
            <p className="m-0 truncate text-sm font-medium text-foreground">{name}</p>
            <p className="m-0 mt-0.5 text-xs text-muted-foreground">{size}</p>
          </div>
          <Button variant="ghost" size="icon" aria-label={`下载 ${name}`}>
            <Download />
          </Button>
        </div>
      ))}
    </div>
  );
}
