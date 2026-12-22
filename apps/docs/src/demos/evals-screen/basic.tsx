"use client";

import { EvalsScreen } from "@matt-ui/ui";
import { useState } from "react";
import { APP_SHELL_SAMPLE_DATA, EVALS_SAMPLE_DATA } from "./data";

export default function EvalsScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <EvalsScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={EVALS_SAMPLE_DATA}
        onSelectVersion={(version) =>
          setLastEvent(`切换评测版本：${version.label}（通过率 ${version.passRate}%）`)
        }
        onRerunAll={(version) => setLastEvent(`已触发重跑全部用例（版本 ${version.label}）`)}
        onReviewChange={(payload) =>
          setLastEvent(
            `${payload.decision === "accepted" ? "已采纳" : "已回退"}提示词变更「${payload.changeId}」（版本 ${payload.versionId}）`,
          )
        }
        onRerunCase={(testCase, versionId) =>
          setLastEvent(`已重跑单条用例：「${testCase.name}」（版本 ${versionId}）`)
        }
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
