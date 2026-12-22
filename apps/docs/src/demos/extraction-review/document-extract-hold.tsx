"use client";

/**
 * 示例：DocumentExtractionReview 的挂起阻断状态（存在挂起风险项时禁止批准入账）。
 */
import { DocumentExtractionReview, type DocumentExtractHandle } from "@matt-ui/motion";
import { RotateCcw } from "lucide-react";
import { useRef } from "react";
import { NORTHWIND_INVOICE_EXTRACT_DATA } from "./document-extract.data";

export default function DocumentExtractionReviewHoldDemo() {
  const handleRef = useRef<DocumentExtractHandle | null>(null);

  return (
    <div className="mx-auto flex w-full max-w-[920px] min-w-0 flex-col gap-3">
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>收款账户已挂起时自动阻断“批准并入账”，采购单号保留人工已核对标记。</span>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
          onClick={() => handleRef.current?.reset()}
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>恢复默认</span>
        </button>
      </div>
      <DocumentExtractionReview
        handleRef={handleRef}
        data={NORTHWIND_INVOICE_EXTRACT_DATA}
        defaultChoices={{ bank: "hold", po: "use" }}
        onApprove={() => undefined}
        onReject={() => undefined}
      />
    </div>
  );
}
