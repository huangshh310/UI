"use client";

import { CrmScreen } from "@matt-ui/ui";
import { useState } from "react";
import { APP_SHELL_SAMPLE_DATA, CRM_SCREEN_SAMPLE_DATA } from "./data";

export default function CrmScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <CrmScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={CRM_SCREEN_SAMPLE_DATA}
        onSelectView={(id) => setLastEvent(`已切换客户视图：${id}`)}
        onCreateView={(view) => setLastEvent(`已新增自定义视图：${view.label}`)}
        onCloseView={(id) => setLastEvent(`已关闭视图页签：${id}`)}
        onSelectStage={(id) => setLastEvent(id ? `已按管道阶段筛选：${id}` : "已恢复全部管道阶段")}
        onSelectCompany={(id) => setLastEvent(`已选中客户记录：${id}`)}
        onEditRecord={(payload) =>
          setLastEvent(`已更新 ${payload.company.name} · ${payload.field} = ${payload.value}`)
        }
        onCreateCompany={(record) => setLastEvent(`已创建客户：${record.name}`)}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
