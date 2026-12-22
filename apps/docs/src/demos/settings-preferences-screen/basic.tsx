"use client";

import { SettingsPreferencesScreen } from "@matt-ui/ui";
import { useState } from "react";
import { APP_SHELL_SAMPLE_DATA, SETTINGS_PREFERENCES_SAMPLE_DATA } from "./data";

export default function SettingsPreferencesScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <SettingsPreferencesScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={SETTINGS_PREFERENCES_SAMPLE_DATA}
        onSelectSettingsSection={(sectionId) => setLastEvent(`切换设置分组：${sectionId}`)}
        onSelectModel={(modelId) => setLastEvent(`默认模型已切换为：${modelId}`)}
        onSelectLanguage={(languageId) => setLastEvent(`界面语言已切换为：${languageId}`)}
        onChangeThemeMode={(mode) => setLastEvent(`外观主题已切换为：${mode}`)}
        onToggleTool={(toolId, enabled) =>
          setLastEvent(`对话工具 ${toolId} 已${enabled ? "开启" : "关闭"}`)
        }
        onSaveInstructions={(instructions) =>
          setLastEvent(`已保存自定义系统指令（共 ${instructions.length} 字）`)
        }
        onDeleteMemory={(memoryId) => setLastEvent(`已删除记忆条目：${memoryId}`)}
        onClearMemories={() => setLastEvent("已清空全部助手记忆条目")}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
