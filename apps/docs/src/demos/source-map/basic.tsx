"use client";

import { SourceMap, type SourceField, type SourceMapItem } from "@matt-ui/motion";
import { useState } from "react";

const DOCS: readonly SourceMapItem[] = [
  {
    id: "d1",
    title: "企业采购合同 #PO-2026-084",
    source: "contract_084.pdf",
    meta: "billing@xingyun.example · 12月18日",
    text: "甲方星云科技向乙方明远数据采购年度云存储服务，合同编号 PO-2026-084，总额人民币 248,000 元，付款周期为验收后 30 个自然日内完成银行转账，收款尾号 7731。",
    fields: [
      { id: "f1", label: "采购方", type: "string", value: "星云科技", quote: "星云科技" },
      { id: "f2", label: "合同编号", type: "string", value: "PO-2026-084", quote: "PO-2026-084" },
      {
        id: "f3",
        label: "合同总额",
        type: "number",
        value: "¥248,000",
        quote: "人民币 248,000 元",
      },
      {
        id: "f4",
        label: "账期条款",
        type: "date",
        value: "30 天",
        quote: "验收后 30 个自然日内",
        flag: { fixed: "30 个自然日" },
      },
      { id: "f5", label: "尾号校验", type: "string", value: "7731", quote: "尾号 7731" },
      {
        id: "f6",
        label: "供应商库 ID",
        type: "string",
        value: "V-1182",
        from: { source: "ERP 台账" },
      },
    ],
  },
  {
    id: "d2",
    title: "云资源扩容审批单 #CR-902",
    source: "cr_902.eml",
    meta: "ops@xingyun.example · 12月19日",
    text: "华东可用区新增 16 台 GPU 推理节点，月度预算上限 92,400 元，审批责任人为陈舟，计划生效日期 2026-12-25。",
    fields: [
      {
        id: "g1",
        label: "扩容规格",
        type: "string",
        value: "16 台 GPU",
        quote: "16 台 GPU 推理节点",
      },
      { id: "g2", label: "月度预算", type: "number", value: "¥92,400", quote: "92,400 元" },
      { id: "g3", label: "审批人", type: "string", value: "陈舟", quote: "陈舟" },
      { id: "g4", label: "生效日期", type: "date", value: "2026-12-25", quote: "2026-12-25" },
    ],
  },
];

export default function SourceMapBasic() {
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);

  return (
    <div className="mx-auto flex w-full max-w-[48rem] flex-col gap-2">
      <SourceMap
        defaultPlaying
        data={DOCS}
        model={{ id: "extractor", name: "结构化抽取引擎", subtitle: "类型化字段溯源" }}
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
