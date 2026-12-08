"use client";
/**
 * 可交互评分：半星精度、键盘步进与表单字段。
 */
import { Rating } from "@matt-ui/ui";
import { useState } from "react";

export default function RatingInteractiveDemo() {
  const [value, setValue] = useState(2.5);

  return (
    <div className="flex flex-col items-center gap-3">
      <Rating value={value} onValueChange={setValue} step={0.5} showValue name="score" />
      <p className="text-xs text-muted-foreground">
        方向键按 0.5 步进，Home/End 跳到两端；当前 {value} 星
      </p>
      <Rating defaultValue={3} size="lg" onValueChange={() => {}} />
    </div>
  );
}
