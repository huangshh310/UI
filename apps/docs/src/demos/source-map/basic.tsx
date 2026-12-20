"use client";

import { SourceMap, type SourceDoc, type SourceField } from "@matt-ui/motion";
import { useState } from "react";

const DOCS: readonly SourceDoc[] = [
  {
    id: "d1",
    title: "企业采购合同 #PO-2026-084",
    source: "contract_084.pdf",
    meta: "3 页 · OCR 置信度 99.2%",
    text: "甲方星云科技向乙方明远数据采购年度云存储服务，合同总额人民币 248,000 元，付款周期为验收后 30 个自然日内完成银行转账，违约金按日万分之三计算。",
    fields: [
      {
        id: "f1",
        label: "采购方",
        type: "组织",
        value: "星云科技",
        quote: "星云科技",
        from: { source: "contract_084.pdf", record: "第 1 段" },
      },
      {
        id: "f2",
        label: "合同总额",
        type: "金额",
        value: "¥248,000",
        quote: "人民币 248,000 元",
        from: { source: "contract_084.pdf", call: "extract_currency" },
      },
      {
        id: "f3",
        label: "账期条款",
        type: "期限",
        value: "30 天",
        quote: "验收后 30 个自然日内",
        flag: { fixed: "30 个自然日" },
      },
    ],
  },
];

export function SourceMapBasic() {
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);

  return (
    <div className="mx-auto flex w-full max-w-[44rem] flex-col gap-2">
      <SourceMap
        docs={DOCS}
        model={{ id: "extractor", name: "结构化抽取引擎", subtitle: "合同字段溯源" }}
        onSelect={(field: SourceField) =>
          setSelectedLabel(`当前定位字段：${field.label}（${field.value ?? "待确认"}）`)
        }
      />
      {selectedLabel ? (
        <p className="m-0 rounded-lg bg-muted/60 px-3 py-1.5 text-xs text-muted-foreground ring-1 ring-border">
          {selectedLabel}
        </p>
      ) : null}
    </div>
  );
}
