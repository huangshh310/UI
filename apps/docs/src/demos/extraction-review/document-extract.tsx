"use client";

/**
 * 示例：DocumentExtractionReview 源文档定位框连线、顺序待核对队列与入账审批流。
 */
import { DocumentExtractionReview, type DocumentExtractHandle } from "@matt-ui/motion";
import { RotateCcw } from "lucide-react";
import { useRef, useState } from "react";
import { NORTHWIND_INVOICE_EXTRACT_DATA } from "./document-extract.data";

export default function DocumentExtractionReviewDemo() {
  const handleRef = useRef<DocumentExtractHandle | null>(null);
  const [log, setLog] = useState<string>("悬停右侧字段查看发票定位连线，或依次核对 2 项风险字段。");

  return (
    <div className="mx-auto flex w-full max-w-[920px] min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>{log}</span>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
          onClick={() => {
            handleRef.current?.reset();
            setLog("已重置审阅进度。");
          }}
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>重置演示</span>
        </button>
      </div>
      <DocumentExtractionReview
        handleRef={handleRef}
        data={NORTHWIND_INVOICE_EXTRACT_DATA}
        onChoose={(fieldId, choice) => setLog(`已处理 ${fieldId}：${choice.label}`)}
        onApprove={() => setLog("已通过全部人工核对并触发入账回调。")}
        onReject={() => setLog("已驳回该单据并触发驳回回调。")}
      />
    </div>
  );
}
