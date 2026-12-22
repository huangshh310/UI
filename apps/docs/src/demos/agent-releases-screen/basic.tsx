"use client";

import { AgentReleasesScreen } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_RELEASES_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

export default function AgentReleasesScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AgentReleasesScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={AGENT_RELEASES_SAMPLE_DATA}
        onSelectRelease={(releaseId) => setLastEvent(`已切换至发布版本 ${releaseId}`)}
        onPromoteRelease={(release, nextStage) =>
          setLastEvent(`已将 ${release.version} 推进至 ${nextStage.label}`)
        }
        onRollbackRelease={(release) =>
          setLastEvent(`已触发 ${release.version} 回滚至基线 ${release.baselineVersion}`)
        }
        onReviewGate={(release, gate, action) =>
          setLastEvent(
            `版本 ${release.version} 门禁「${gate.name}」执行${action === "override" ? "人工覆写" : "重新检查"}`,
          )
        }
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
