"use client";

import { DEFAULT_INTEGRATION_PICKER_DATA, IntegrationPicker } from "@matt-ui/motion";
import { useState } from "react";

export default function IntegrationPickerBasicDemo() {
  const [feedback, setFeedback] = useState("");

  return (
    <div className="mx-auto grid w-full max-w-[660px] gap-2.5">
      <IntegrationPicker
        data={DEFAULT_INTEGRATION_PICKER_DATA}
        surface="clean"
        onBack={() => setFeedback("已返回上一级命令菜单")}
        onExplore={(id) => setFeedback(`正在查看集成「${id}」的配置详情`)}
        onToggle={(id, connected) =>
          setFeedback(connected ? `已连接集成「${id}」` : `已断开集成「${id}」`)
        }
      />
      {feedback && (
        <p className="m-0 rounded-lg border border-border/70 bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
          {feedback}
        </p>
      )}
    </div>
  );
}
