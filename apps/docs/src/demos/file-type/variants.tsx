/**
 * 示例：outline / solid / light / mono 四种形态对比，同样的五种格式逐行换肤。
 */
"use client";

import { FileType } from "@matt-ui/ui";
import type { FileTypeVariant } from "@matt-ui/ui";

const VARIANTS: { variant: FileTypeVariant; label: string }[] = [
  { variant: "outline", label: "描边" },
  { variant: "solid", label: "实心" },
  { variant: "light", label: "浅色" },
  { variant: "mono", label: "单色" },
];
const TYPES = ["pdf", "docx", "xlsx", "jpg", "zip"] as const;

export default function FileTypeVariantsDemo() {
  return (
    <div className="flex flex-col items-center gap-4">
      {VARIANTS.map(({ variant, label }) => (
        <div key={variant} className="flex items-center gap-4">
          <span className="w-12 text-right text-xs text-muted-foreground">{label}</span>
          {TYPES.map((type) => (
            <FileType key={type} type={type} variant={variant} />
          ))}
        </div>
      ))}
    </div>
  );
}
