"use client";

import { AgentPermissionsScreen } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_PERMISSIONS_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

export default function AgentPermissionsScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AgentPermissionsScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={AGENT_PERMISSIONS_SAMPLE_DATA}
        onChangeAutonomy={(level) => setLastEvent(`已切换自主级别：${level}`)}
        onToggleRedLine={(rule, enabled) =>
          setLastEvent(`安全红线「${rule.title}」已${enabled ? "开启" : "关闭"}`)
        }
        onChangeAppAction={(app, action, policy) =>
          setLastEvent(`已更新「${app.name} / ${action.name}」执行策略为：${policy}`)
        }
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
