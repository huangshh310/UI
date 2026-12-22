"use client";

import { SettingsNotificationsScreen } from "@matt-ui/ui";
import { useState } from "react";
import { APP_SHELL_SAMPLE_DATA, SETTINGS_NOTIFICATIONS_SAMPLE_DATA } from "./data";

export default function SettingsNotificationsScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <SettingsNotificationsScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={SETTINGS_NOTIFICATIONS_SAMPLE_DATA}
        onSelectSettingsSection={(sectionId) => setLastEvent(`切换设置分组：${sectionId}`)}
        onSaveDigest={(config) =>
          setLastEvent(
            `已保存每日摘要：${config.enabled ? `开启（${config.sendTime}）` : "已停用"}`,
          )
        }
        onChangeChannel={(categoryId, channel) =>
          setLastEvent(`通知类型 ${categoryId} 投递渠道已设为：${channel}`)
        }
        onChangeQuietHours={(config) =>
          setLastEvent(
            `夜间免打扰已更新：${config.enabled ? `${config.startTime}–${config.endTime}` : "已关闭"}`,
          )
        }
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
