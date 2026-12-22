"use client";

import { IntegrationsScreen } from "@matt-ui/ui";
import { useState } from "react";
import { INTEGRATIONS_SAMPLE_DATA, INTEGRATIONS_SHELL_DATA } from "./data";

export default function IntegrationsScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <IntegrationsScreen
        shell="inset"
        shellData={INTEGRATIONS_SHELL_DATA}
        data={INTEGRATIONS_SAMPLE_DATA}
        onConnect={(item) => setLastEvent(`已连接应用：${item.name}`)}
        onConfigure={(item) => setLastEvent(`打开配置面板：${item.name}`)}
        onDisconnect={(item) => setLastEvent(`已断开连接：${item.name}`)}
        onCategoryChange={(cat) => setLastEvent(`切换应用分类：${cat}`)}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
