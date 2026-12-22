"use client";

import { SettingsGeneralScreen } from "@matt-ui/ui";
import { useState } from "react";
import { APP_SHELL_SAMPLE_DATA, SETTINGS_GENERAL_SAMPLE_DATA } from "./data";

export default function SettingsGeneralScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <SettingsGeneralScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={SETTINGS_GENERAL_SAMPLE_DATA}
        onSelectSettingsSection={(sectionId) => setLastEvent(`切换设置分组：${sectionId}`)}
        onSaveWorkspace={(payload) =>
          setLastEvent(
            `已保存工作区：${payload.monogram} · ${payload.name}（slug: ${payload.slug}）`,
          )
        }
        onSaveContext={(payload) =>
          setLastEvent(`已更新企业背景上下文（${payload.summary.length} 字）`)
        }
        onDeleteWorkspace={(workspaceName) =>
          setLastEvent(`已通过名称校验并提交删除工作区：${workspaceName}`)
        }
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
