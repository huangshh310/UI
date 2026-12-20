"use client";

/**
 * 示例：TipsPanel 以三列网格展示六条上手提示。
 * 点击每条提示的动作后原地转为完成态，标题区计数逐位滚动 +1，全部完成时出现绿色徽章。
 */
import { TipsPanel } from "@matt-ui/ui";
import { useState } from "react";
import { ONBOARDING_TIPS } from "./data";

export default function TipsPanelBasicDemo() {
  const [message, setMessage] = useState("");

  return (
    <div className="mx-auto grid w-full max-w-2xl gap-2">
      <TipsPanel
        className="w-full"
        title="小提示"
        data={ONBOARDING_TIPS}
        onAction={(_id, item) => setMessage(`已执行「${item.title}」`)}
      />
      <output className="min-h-4 text-xs text-muted-foreground">{message}</output>
    </div>
  );
}
