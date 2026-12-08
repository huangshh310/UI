/**
 * 示例：用 getFileType 从文件名解析类型——覆盖点文件、
 * well-known 名称、路径与 MIME 类型。
 */
"use client";

import { FileType, getFileType } from "@matt-ui/ui";

const NAMES = [
  "报告终版.pdf",
  "src/index.tsx",
  "Dockerfile",
  ".env.local",
  ".gitignore",
  "go.mod",
  "应用安装包.apk",
  "photos/旅行.heic",
  "application/zip",
  "设计稿.fig",
];

export default function FileTypeResolveDemo() {
  return (
    <div className="grid w-full max-w-lg grid-cols-2 gap-x-6 gap-y-2.5">
      {NAMES.map((name) => (
        <div key={name} className="flex min-w-0 items-center gap-2.5">
          <FileType type={getFileType(name)} size="xs" />
          <span className="truncate font-mono text-xs text-muted-foreground">{name}</span>
        </div>
      ))}
    </div>
  );
}
