"use client";

import { ColorPicker } from "@matt-ui/ui";
import { useState } from "react";
import { GLAZE_SWATCHES } from "./data";

export default function ColorPickerAlphaPresetsDemo() {
  const [value, setValue] = useState("hsl(253 62% 55% / 0.82)");

  return (
    <div className="flex flex-col items-center gap-3">
      <ColorPicker
        label="矿釉半透明调色"
        space="hsl"
        format="hsl"
        showAlpha
        value={value}
        onValueChange={setValue}
        presets={GLAZE_SWATCHES}
        labels={{ presets: "传统矿釉色板" }}
        className="w-[300px]"
      />
      <p className="m-0 font-mono text-xs text-muted-foreground">当前色值：{value}</p>
    </div>
  );
}
