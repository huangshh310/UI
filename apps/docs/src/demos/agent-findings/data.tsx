/**
 * AgentFindings 示例数据。正式组件不内置任何检查数据，这里的数据只服务于展示站示例。
 */
import { Claude, Gemini, OpenAI } from "@lobehub/icons";
import type { AgentFindingsData, Finding, FindingAgent } from "@matt-ui/motion";

export const FINDING_TASKS = [
  {
    id: "ledger",
    name: "账务核对",
    model: "Claude Opus",
    avatar: <Claude.Color size={14} />,
    total: 24,
    steps: [
      "核对订单与支付流水",
      "检查部分退款的累计金额",
      "比对跨日结算记录",
      "复核优惠券分摊金额",
    ],
  },
  {
    id: "replay",
    name: "交易回放",
    model: "GPT-5",
    avatar: <OpenAI size={14} />,
    total: 18,
    steps: ["重放支付回调", "模拟重复提交订单", "重试超时的扣款请求", "核对取消订单后的库存"],
  },
  {
    id: "rules",
    name: "规则验证",
    model: "Gemini Pro",
    avatar: <Gemini.Color size={14} />,
    total: 12,
    steps: [
      "验证折扣的适用范围",
      "验证订单总额与明细之和",
      "检查满减活动的边界条件",
      "验证积分抵扣上限",
    ],
  },
  {
    id: "perf",
    name: "性能分析",
    model: "Claude Sonnet",
    avatar: <Claude.Color size={14} />,
    total: 10,
    steps: [
      "分析商品查询耗时",
      "统计结算页的数据库请求",
      "检查批量查询的缓存命中率",
      "对比高峰期的响应时间",
    ],
  },
];

export const FINDING_ISSUES: (Finding & { detail: string })[] = [
  {
    id: "index",
    agentId: "perf",
    at: -42000,
    severity: "note",
    title: "商品查询缺少组合索引",
    location: "catalog.ts:12",
    detail: "按店铺和商品编号联合查询时，数据库扫描了整个店铺的商品。可为这两个字段建立组合索引。",
  },
  {
    id: "refund",
    agentId: "ledger",
    at: 2000,
    severity: "critical",
    title: "退款金额超过订单实付金额",
    location: "refund.ts:142",
    detail:
      "订单实付 120 元，先后两次退款 80 元。第二次退款前需扣除已退金额，将本次可退金额限制在 40 元。",
  },
  {
    id: "retry",
    agentId: "replay",
    at: 5000,
    severity: "warning",
    title: "重复提交会创建两笔订单",
    location: "order.ts:88",
    detail:
      "网络超时后重新提交，系统为同一次结算创建了两个订单。可使用结算编号识别重复请求并返回已有订单。",
  },
  {
    id: "read",
    agentId: "perf",
    at: 8000,
    severity: "note",
    title: "结算时逐条查询商品价格",
    location: "pricing.ts:61",
    detail: "购物车中有 20 件商品时，会发起 20 次查询。建议一次性读取价格，再按商品编号匹配。",
  },
  {
    id: "rounding",
    agentId: "ledger",
    at: 11000,
    severity: "warning",
    title: "分摊优惠后相差一分钱",
    location: "split.ts:31",
    detail: "10 元优惠平均分给三件商品时，逐件四舍五入只抵扣了 9.99 元。请将尾差计入最后一件商品。",
  },
  {
    id: "coupon",
    agentId: "rules",
    at: 14000,
    severity: "critical",
    title: "整单折扣与单品优惠重复生效",
    location: "discount.ts:204",
    detail: "活动规则要求两种优惠互斥。先计算各自的优惠金额，结算时仅采用金额较高的一项。",
  },
  {
    id: "stock",
    agentId: "replay",
    at: 17000,
    severity: "warning",
    title: "订单取消后库存未及时恢复",
    location: "stock.ts:57",
    detail: "取消成功后，库存仍被占用到预留期结束。可在取消事件中释放库存，并记录释放结果。",
  },
  {
    id: "points",
    agentId: "rules",
    at: 20000,
    severity: "note",
    title: "积分抵扣上限重复计算",
    location: "points.ts:96",
    detail: "订单金额不变时，每次切换支付方式都会重新计算抵扣上限。可在金额变更时统一更新。",
  },
];

export const REPLAY_FINISH = 26;
function frame(second: number): { data: AgentFindingsData; now: number } {
  const agents: FindingAgent[] = FINDING_TASKS.map(({ steps, ...agent }, index) => {
    const done = Math.min(
      agent.total,
      Math.floor((second * agent.total) / (index === 3 ? 18 : REPLAY_FINISH)),
    );
    return {
      ...agent,
      done,
      step: steps[Math.min(steps.length - 1, Math.floor((done * steps.length) / agent.total))]!,
    };
  });
  const now = second * 1000;
  return { data: { agents, findings: FINDING_ISSUES.filter((issue) => issue.at <= now) }, now };
}
export const REPLAY_FRAMES = Array.from({ length: REPLAY_FINISH + 1 }, (_, index) => frame(index));

/** 后端返回的检查报告原始结构，字段命名由你的服务决定 */
export interface ReviewReport {
  workers: { worker_id: string; display_name: string; completed: number; planned: number }[];
  issues: {
    issue_id: string;
    worker_id: string;
    summary: string;
    level: "P0" | "P1" | "P2";
    file?: string;
    created_ms: number;
  }[];
}

export const REVIEW_REPORT: ReviewReport = {
  workers: [
    { worker_id: "w1", display_name: "Security scan", completed: 14, planned: 14 },
    { worker_id: "w2", display_name: "Type audit", completed: 9, planned: 16 },
  ],
  issues: [
    {
      issue_id: "i1",
      worker_id: "w1",
      summary: "Token logged in plain text",
      level: "P0",
      file: "auth.ts:41",
      created_ms: 4000,
    },
    {
      issue_id: "i2",
      worker_id: "w2",
      summary: "Implicit any in reducer",
      level: "P1",
      file: "store.ts:12",
      created_ms: 9000,
    },
    {
      issue_id: "i3",
      worker_id: "w2",
      summary: "Unused export",
      level: "P2",
      created_ms: 12000,
    },
  ],
};

const LEVELS = { P0: "critical", P1: "warning", P2: "note" } as const;

/** 把检查报告转换为 AgentFindings 的数据模型 */
export const toFindingsData = (report: ReviewReport): AgentFindingsData => ({
  agents: report.workers.map((worker) => ({
    id: worker.worker_id,
    name: worker.display_name,
    done: worker.completed,
    total: worker.planned,
  })),
  findings: report.issues.map((issue) => ({
    id: issue.issue_id,
    agentId: issue.worker_id,
    title: issue.summary,
    severity: LEVELS[issue.level],
    location: issue.file,
    at: issue.created_ms,
  })),
});
