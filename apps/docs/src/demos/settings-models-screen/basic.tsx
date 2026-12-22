"use client";

import { SettingsModelsScreen } from "@matt-ui/ui";
import { useState } from "react";
import { APP_SHELL_SAMPLE_DATA, SETTINGS_MODELS_SAMPLE_DATA } from "./data";

export default function SettingsModelsScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <SettingsModelsScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={SETTINGS_MODELS_SAMPLE_DATA}
        onSelectSettingsSection={(sectionId) => setLastEvent(`切换设置分组：${sectionId}`)}
        onChangeDefaults={(next) =>
          setLastEvent(`默认模型已更新：对话=${next.chatModelId}，图像=${next.imageModelId}`)
        }
        onToggleModel={(modelId, enabled) =>
          setLastEvent(`模型 ${modelId} 已${enabled ? "启用" : "停用"}`)
        }
        onAddEndpoint={(payload) =>
          setLastEvent(`已新增自定义端点：${payload.name} (${payload.modelId})`)
        }
        onRemoveEndpoint={(endpointId) => setLastEvent(`已删除自定义端点：${endpointId}`)}
        onAddApiKey={(payload) =>
          setLastEvent(`已添加自有 API Key：${payload.name}（${payload.provider}）`)
        }
        onRevokeApiKey={(keyId) => setLastEvent(`已吊销 API Key：${keyId}`)}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
