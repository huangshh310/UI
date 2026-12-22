"use client";

import { SettingsPrivacyScreen } from "@matt-ui/ui";
import { useState } from "react";
import { APP_SHELL_SAMPLE_DATA, SETTINGS_PRIVACY_SAMPLE_DATA } from "./data";

export default function SettingsPrivacyScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <SettingsPrivacyScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={SETTINGS_PRIVACY_SAMPLE_DATA}
        onSelectSettingsSection={(sectionId) => setLastEvent(`切换设置分组：${sectionId}`)}
        onTogglePreference={(preferenceId, enabled) =>
          setLastEvent(`隐私授权 ${preferenceId} 已${enabled ? "开启" : "关闭"}`)
        }
        onRevokeSession={(sessionId) => setLastEvent(`已注销登录会话：${sessionId}`)}
        onRevokeShare={(shareId) => setLastEvent(`已撤销公开分享链接：${shareId}`)}
        onExportChats={() => setLastEvent("已发起全部对话归档导出任务")}
        onDeleteAllChats={() => setLastEvent("已通过二次确认并提交全部对话删除请求")}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
