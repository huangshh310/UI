"use client";

import { SettingsBlock, type WorkspaceSettingsState } from "@matt-ui/ui";
import { useState } from "react";
import { WORKSPACE_SETTINGS_DATA } from "./data";

export default function SettingsBlockProductionDemo() {
  const [value, setValue] = useState<WorkspaceSettingsState>({
    region: "ap-southeast-1",
    releaseAlert: true,
    auditAlert: false,
  });
  const [savedInfo, setSavedInfo] = useState("");
  return (
    <div className="flex w-full flex-col items-center gap-2">
      <SettingsBlock
        variant="elevated"
        title="生产环境偏好"
        description="受控模式：偏好值由页面状态持有，保存时提交到服务端。"
        data={WORKSPACE_SETTINGS_DATA}
        value={value}
        onValueChange={setValue}
        onSave={({ region, releaseAlert }) =>
          setSavedInfo(`已应用区域 ${region}，发布告警：${releaseAlert ? "开启" : "关闭"}`)
        }
        onReset={() => setSavedInfo("已恢复到上次保存的设置")}
      />
      {savedInfo && <p className="m-0 font-mono text-xs text-muted-foreground">{savedInfo}</p>}
    </div>
  );
}
