"use client";

import { ModelSelector, type ModelSelectorData, type ModelSelectorValue } from "@matt-ui/ui";
import { useState } from "react";
import { RAW_MODEL_CATALOG, type RawModelCatalogResponse } from "./data";

const adaptCatalog = (res: RawModelCatalogResponse): ModelSelectorData =>
  res.models.map((item) => ({
    id: item.code,
    name: item.label,
    provider: item.org,
    contextWindow: item.ctx,
    badge: item.tag,
    supportsReasoning: item.thinking,
  }));

export default function ModelSelectorAdapterDemo() {
  const [selected, setSelected] = useState<ModelSelectorValue | null>(null);

  return (
    <div className="flex flex-col items-start gap-3">
      <ModelSelector
        data={RAW_MODEL_CATALOG}
        adapter={adaptCatalog}
        showWebSearchToggle
        labels={{
          searchPlaceholder: "按代号或厂商筛选…",
          thinking: "链式推理",
          webSearch: "实时检索",
        }}
        onValueChange={setSelected}
      />
      {selected && (
        <p className="m-0 font-mono text-xs text-muted-foreground">
          已选：{selected.modelId}（{selected.effort}）
        </p>
      )}
    </div>
  );
}
