/**
 * 示例：导出格式选择器——solid 实心图标作为可选卡片，
 * 选中态用信号色描边表达。
 */
"use client";

import { FileType } from "@matt-ui/ui";
import { useState } from "react";

const FORMATS = [
  { type: "pdf", name: "PDF 文档" },
  { type: "docx", name: "Word" },
  { type: "xlsx", name: "Excel" },
  { type: "png", name: "PNG 图片" },
  { type: "svg", name: "SVG 矢量" },
] as const;

export default function FileTypeFormatPickerDemo() {
  const [selected, setSelected] = useState<string>("pdf");

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-start justify-center gap-3">
        {FORMATS.map(({ type, name }) => (
          <button
            key={type}
            type="button"
            aria-pressed={selected === type}
            onClick={() => setSelected(type)}
            className={`flex w-20 flex-col items-center gap-2 rounded-xl border border-solid p-3 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              selected === type
                ? "border-signal bg-signal/5"
                : "border-border bg-card hover:border-input"
            }`}
          >
            <FileType type={type} variant="solid" size="lg" />
            <span className="text-xs font-medium text-foreground">{name}</span>
          </button>
        ))}
      </div>
      <p className="m-0 text-sm text-muted-foreground">
        将导出为 <span className="font-medium text-foreground">{selected.toUpperCase()}</span> 格式
      </p>
    </div>
  );
}
