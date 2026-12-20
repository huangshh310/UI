"use client";

/**
 * 示例：AiSurfaceAgent 将带检索特征的表格自动升权为 DataTable，将组合框字段升权为可搜索 Combobox。
 */
import { AiSurfaceAgent } from "@matt-ui/ui";
import { useState } from "react";
import { UPGRADE_SCHEMA, UPGRADE_VIEW } from "./data";

const AiSurfaceAgentDataUpgrade = () => {
  const [zone, setZone] = useState("ap-east-1");
  const [pickedHost, setPickedHost] = useState("未选择节点");

  return (
    <div className="flex w-full flex-col gap-2.5">
      <AiSurfaceAgent
        schema={UPGRADE_SCHEMA}
        uischema={UPGRADE_VIEW}
        onDataChange={(next) => setZone(String(next.zone ?? ""))}
        onAction={(ev) => {
          if (ev.payload?.host) setPickedHost(String(ev.payload.host));
        }}
      />
      <p className="m-0 font-mono text-xs text-muted-foreground">
        {`当前可用区：${zone || "未选"} · 最近点击节点：${pickedHost}`}
      </p>
    </div>
  );
};

export default AiSurfaceAgentDataUpgrade;
