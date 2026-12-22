"use client";

import { SettingsProfileScreen } from "@matt-ui/ui";
import { useState } from "react";
import { APP_SHELL_SAMPLE_DATA, SETTINGS_PROFILE_SAMPLE_DATA } from "./data";

export default function SettingsProfileScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <SettingsProfileScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={SETTINGS_PROFILE_SAMPLE_DATA}
        onSelectSettingsSection={(sectionId) => setLastEvent(`切换设置分组：${sectionId}`)}
        onSaveProfile={(payload) =>
          setLastEvent(
            `已保存个人资料：${payload.fullName}（${payload.roleTitle} · ${payload.email}）`,
          )
        }
        onSaveTimePreferences={(payload) =>
          setLastEvent(
            `已保存时间偏好：${payload.timezone} · ${payload.timeFormat} · 周起始日 ${payload.weekStart}`,
          )
        }
        onSavePersonalContext={(payload) =>
          setLastEvent(`已保存个人背景上下文（${payload.summary.length} 字）`)
        }
        onUpdatePassword={() => setLastEvent("密码校验通过并已提交登录密码更新")}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
