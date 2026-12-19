"use client";

import { ResponseStream, type ResponseFeedback } from "@matt-ui/motion";
import { useState } from "react";

const sample = `可以通过 \`createFeatureFlag\` 在路由入口控制放量比例：

\`\`\`ts
export function showNewBilling(orgId: string, ratio = 0.1) {
  return hashOrg(orgId) % 100 < Math.round(ratio * 100);
}
\`\`\`

建议同时记录 \`billing_variant\` 埋点，便于回滚前核对支付转化率。`;

export function ResponseStreamClassic() {
  const [feedback, setFeedback] = useState<ResponseFeedback>("up");
  return (
    <div className="mx-auto flex w-full max-w-[32.5rem] flex-col gap-3">
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-full bg-card px-4 py-2 text-sm leading-5 text-card-foreground shadow-xs ring-1 ring-border">
          给我一个按组织 ID 灰度的示例代码
        </div>
      </div>
      <ResponseStream
        surface="classic"
        status="done"
        text={sample}
        agent={{ id: "builder", name: "Builder" }}
        steer={[{ id: "next-1", text: "补充对应的单元测试用例", kind: "queued" }]}
        meta={{ ms: 4200, tokens: 138 }}
        showRate
        feedback={feedback}
        onFeedback={setFeedback}
        onRegenerate={() => {}}
      />
    </div>
  );
}
