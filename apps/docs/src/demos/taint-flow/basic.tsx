"use client";

import { TaintFlow, type TaintMessage } from "@matt-ui/motion";
import { useEffect, useMemo, useState } from "react";
import { VENDOR_QUOTE_FLOW } from "./data";

const TOTAL = VENDOR_QUOTE_FLOW.messages.length;

export default function TaintFlowBasic() {
  const [count, setCount] = useState(TOTAL);
  const [selected, setSelected] = useState<TaintMessage | null>(null);
  const data = useMemo(
    () => ({ ...VENDOR_QUOTE_FLOW, messages: VENDOR_QUOTE_FLOW.messages.slice(0, count) }),
    [count],
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCount((prev) => (prev >= TOTAL ? 2 : prev + 1));
    }, 1500);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="mx-auto grid w-full max-w-[46rem] gap-2">
      <TaintFlow
        data={data}
        title="提示词注入污点传播链"
        onSelectedIdChange={(_, message) => setSelected(message)}
      />
      <output className="min-h-4 text-xs text-muted-foreground">
        {selected ? `已选中消息：${selected.label}` : ""}
      </output>
    </div>
  );
}
