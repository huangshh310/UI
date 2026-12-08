/**
 * 示例：mini 到 xl 六档尺寸底部对齐；mini 适配数据表格行的 18px 密度。
 */
"use client";

import { FileType } from "@matt-ui/ui";
import type { FileTypeSize } from "@matt-ui/ui";

const SIZES: FileTypeSize[] = ["mini", "xs", "sm", "default", "lg", "xl"];

export default function FileTypeSizesDemo() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-5">
      {SIZES.map((size) => (
        <div key={size} className="flex flex-col items-center gap-2">
          <FileType type="pdf" size={size} />
          <span className="text-sm text-muted-foreground">{size}</span>
        </div>
      ))}
    </div>
  );
}
