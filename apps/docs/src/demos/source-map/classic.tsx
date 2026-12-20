"use client";

import { SourceMap, type SourceMapItem } from "@matt-ui/motion";

const DOCS: readonly SourceMapItem[] = [
  {
    id: "c1",
    title: "故障复盘纪要 #INC-419",
    source: "incident_419.md",
    text: "2026 年 12 月 18 日 03:14 UTC 支付网关出现连接池耗尽，影响华东区结算接口约 11 分钟，最终由值班工程师回滚至 v4.12.0 恢复。",
    fields: [
      { id: "i1", label: "故障原因", type: "文本", value: "连接池耗尽", quote: "连接池耗尽" },
      { id: "i2", label: "影响时长", type: "耗时", value: "11 分钟", quote: "约 11 分钟" },
      { id: "i3", label: "恢复版本", type: "版本", value: "v4.12.0", quote: "v4.12.0" },
    ],
  },
];

export default function SourceMapClassic() {
  return (
    <div className="mx-auto w-full max-w-[44rem]">
      <SourceMap
        data={DOCS}
        model={{ id: "inc", name: "事件要素提取", subtitle: "Classic 托盘外观" }}
        surface="classic"
      />
    </div>
  );
}
