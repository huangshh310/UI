"use client";

/**
 * 一次智能体运行轨迹：代码搜索 → 读取文件 → 测试失败 → 修复进行中。
 * 失败步骤默认展开 diff 与测试日志，运行中步骤带旋转指示与文字徽章。
 */
import { Trace } from "@matt-ui/ui";
import type { TraceNode } from "@matt-ui/ui";

const DIFF_LINES = [
  { sign: "-", tone: "text-destructive", text: "  expect(total).toBe(1200)" },
  { sign: "+", tone: "text-success", text: "  expect(total).toBe(1280)" },
  { sign: " ", tone: "text-muted-foreground", text: "  // 含新版服务费 80 元" },
];

const DiffDetail = () => (
  <div className="overflow-hidden rounded-lg border border-solid border-border/70 bg-secondary/40 font-mono text-[11px] leading-relaxed">
    <div className="border-b border-solid border-border/60 px-2.5 py-1 text-muted-foreground">
      checkout.test.ts · 断言修正
    </div>
    {DIFF_LINES.map((line) => (
      <div key={line.text} className={`px-2.5 ${line.tone}`}>
        {line.sign} {line.text}
      </div>
    ))}
  </div>
);

const TEST_LOG = (
  <div className="rounded-lg border border-solid border-destructive/25 bg-destructive/6 px-2.5 py-1.5 font-mono text-[11px] leading-relaxed">
    <p className="text-destructive">✕ 结算页 › 满减后合计金额 › 期望 1280 实得 1200</p>
    <p className="text-destructive">✕ 结算页 › 运费模板 › 期望免邮实收 12</p>
    <p className="text-muted-foreground">2 failed · 14 passed · 耗时 3.8s</p>
  </div>
);

const SEARCH_DETAIL = (
  <div className="flex flex-col gap-0.5 font-mono text-[11px]">
    <span className="text-muted-foreground">匹配「结算 / checkout」共 3 个文件：</span>
    <span>apps/shop/checkout.tsx · src/lib/pricing.ts · tests/checkout.test.ts</span>
  </div>
);

const NODES: TraceNode[] = [
  { id: "search", title: "语义搜索相关代码", status: "success", detail: SEARCH_DETAIL },
  { id: "read", title: "读取 pricing.ts 与 checkout.tsx", status: "success" },
  { id: "test-1", title: "运行 checkout 测试套件", status: "failed", detail: TEST_LOG },
  {
    id: "fix",
    title: "修正断言并加入服务费",
    status: "running",
    detail: <DiffDetail />,
    defaultExpanded: true,
  },
  { id: "test-2", title: "重新运行测试套件", status: "pending" },
  { id: "commit", title: "提交修复并生成摘要", status: "pending" },
];

export default function AgentRunDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <div className="flex items-center justify-between px-1">
        <p className="text-xs font-medium text-foreground">修复结算页金额计算错误</p>
        <span className="font-mono text-[10px] text-muted-foreground">run-4821</span>
      </div>
      <div className="rounded-2xl border border-solid border-border/80 bg-card p-2">
        <Trace nodes={NODES} defaultExpanded={["test-1"]} ariaLabel="智能体运行轨迹" />
      </div>
    </div>
  );
}
