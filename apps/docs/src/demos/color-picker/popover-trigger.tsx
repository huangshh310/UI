"use client";

import { Button, ColorPicker, Popover } from "@matt-ui/ui";
import { useState } from "react";

const SWATCHES = ["#6547d4", "#0f766e", "#b45309", "#be123c", "#1d4ed8", "#3f3f46"];

export default function ColorPickerPopoverTriggerDemo() {
  const [color, setColor] = useState("#6547d4");

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Popover
        align="start"
        label="选择品牌强调色"
        trigger={
          <Button variant="outline" className="gap-2.5 pr-3 pl-2 font-mono text-xs uppercase">
            <span
              aria-hidden="true"
              className="size-4 rounded-md border border-black/10 shadow-2xs dark:border-white/15"
              style={{ backgroundColor: color }}
            />
            <span>{color}</span>
          </Button>
        }
        className="w-auto p-2"
      >
        <ColorPicker
          value={color}
          onValueChange={setColor}
          presets={SWATCHES}
          className="border-0 bg-transparent p-1 shadow-none"
        />
      </Popover>
      <span className="text-xs text-muted-foreground">点击色块胶囊弹出完整拾色面板</span>
    </div>
  );
}
