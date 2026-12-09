"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ColorPicker,
} from "@matt-ui/ui";
import { useState } from "react";

const STUDIO_PRESETS = ["#6547d4", "#2563eb", "#0d9488", "#c2410c", "#9f1239", "#52525b"];

export default function ColorPickerTokenPreviewDemo() {
  const [accent, setAccent] = useState("#6547d4");

  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-5 md:flex-row md:items-start md:justify-center">
      <ColorPicker
        label="工坊主强调色"
        value={accent}
        onValueChange={setAccent}
        presets={STUDIO_PRESETS}
      />
      <Card
        variant="elevated"
        className="w-full max-w-xs overflow-hidden"
        style={{ borderColor: accent }}
      >
        <div aria-hidden="true" className="h-2 w-full" style={{ backgroundColor: accent }} />
        <CardHeader>
          <CardTitle>实时主题色卡预览</CardTitle>
          <CardDescription>拖动左侧色盘，即时观察器物边框与色标联动变化。</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2.5 pt-0">
          <div className="flex items-center justify-between rounded-xl border border-border bg-muted/40 px-3 py-2 font-mono text-xs">
            <span className="text-muted-foreground">--brand-accent</span>
            <span className="inline-flex items-center gap-1.5 font-medium text-foreground uppercase">
              <span
                aria-hidden="true"
                className="size-3 rounded-full border border-black/10 dark:border-white/15"
                style={{ backgroundColor: accent }}
              />
              {accent}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
            {[0.18, 0.4, 0.7, 1].map((opacity) => (
              <div
                key={opacity}
                className="h-7 rounded-lg border border-border/50"
                style={{ backgroundColor: accent, opacity }}
              />
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
