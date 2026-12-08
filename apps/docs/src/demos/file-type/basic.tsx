/**
 * 示例：FileType 的常见格式——默认 outline 形态下各类型自带品牌色。
 */
"use client";

import { FileType } from "@matt-ui/ui";

const TYPES = ["pdf", "docx", "xlsx", "pptx", "jpg", "mp4", "mp3", "zip", "ts", "json"] as const;

export default function FileTypeBasicDemo() {
  return (
    <div className="grid grid-cols-5 items-center justify-items-center gap-4">
      {TYPES.map((type) => (
        <FileType key={type} type={type} />
      ))}
    </div>
  );
}
