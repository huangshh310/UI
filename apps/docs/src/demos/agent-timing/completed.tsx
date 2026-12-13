import { AgentTiming } from "@matt-ui/ui";

export function AgentTimingCompleted() {
  return (
    <AgentTiming
      className="mx-auto max-w-[720px]"
      title="夜间索引重建"
      participants={[
        { id: "plan", name: "调度" },
        { id: "index", name: "索引服务" },
        { id: "check", name: "质量检查" },
      ]}
      segments={[
        { who: "plan", state: "thinking", start: 10, end: 420, label: "分配分片" },
        { who: "index", state: "tool", start: 450, end: 3450, label: "build_index" },
        { who: "check", state: "tool", start: 1500, end: 2450, label: "sample_check" },
        { who: "check", state: "tool", start: 3500, end: 4040, label: "verify_index" },
        { who: "plan", state: "thinking", start: 4070, end: 4600, label: "归档报告" },
      ]}
      handoffs={[
        { from: "plan", to: "index", at: 435, label: "启动索引任务" },
        { from: "index", to: "check", at: 1480, label: "抽查第一批数据" },
        { from: "index", to: "check", at: 3480, label: "核对分片总数" },
        { from: "check", to: "plan", at: 4050, label: "校验通过" },
      ]}
    />
  );
}
