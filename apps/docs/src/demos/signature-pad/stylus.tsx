"use client";

/**
 * 触控笔模式与只读/禁用态：stylusOnly 仅响应 Apple Pencil 等 pen 输入，
 * 抑制手指滑动误触；下方对照只读回显与禁用提交场景。
 */
import { SignaturePad } from "@matt-ui/ui";
import { PenLine } from "lucide-react";
import { useState } from "react";

const SAMPLE_STROKE = JSON.stringify([
  {
    width: 2.4,
    points: [
      { x: 60, y: 120, time: 0 },
      { x: 90, y: 80, time: 40 },
      { x: 140, y: 110, time: 80 },
      { x: 190, y: 70, time: 120 },
      { x: 240, y: 105, time: 160 },
    ],
  },
  {
    width: 3,
    points: [
      { x: 70, y: 150, time: 300 },
      { x: 230, y: 150, time: 350 },
    ],
  },
]);

export default function SignaturePadStylusDemo() {
  const [value, setValue] = useState("");

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <div className="flex items-center gap-1.5">
        <PenLine className="size-3.5 text-muted-foreground" aria-hidden="true" />
        <span className="font-sans text-sm font-medium text-foreground">平板签收（仅触控笔）</span>
      </div>
      <SignaturePad
        className="h-40"
        stylusOnly
        placeholder="请使用触控笔签名，手指滑动只会滚动页面"
        value={value}
        onValueChange={setValue}
      />
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <span className="font-sans text-xs text-muted-foreground">只读回显存档签章</span>
          <SignaturePad
            readOnly
            defaultValue={SAMPLE_STROKE}
            className="h-28"
            aria-label="存档签名"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="font-sans text-xs text-muted-foreground">禁用（已提交锁定）</span>
          <SignaturePad
            disabled
            defaultValue={SAMPLE_STROKE}
            className="h-28"
            aria-label="已锁定签名"
          />
        </div>
      </div>
    </div>
  );
}
