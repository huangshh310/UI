/**
 * JudgeBracket 示例数据。组件不内置任何候选方案或裁决，这里的数据只服务于展示站示例。
 */
import type { Contender, JudgeBracketData, JudgeVerdict } from "@matt-ui/ui";
import { Claude, Gemini, Grok, OpenAI } from "@lobehub/icons";

export const PAYMENT_CONTENDERS: Contender[] = [
  {
    id: "key",
    name: "支付幂等键",
    icon: <Claude.Color size={14} />,
    meta: "Claude Sonnet · +18 −4 · 3 个文件 · 42/42 通过",
    output:
      "每次结账使用固定的支付标识。请求超时后用同一个标识重试，支付服务会返回首次扣款的结果。\ncharge(order, { key: checkout.id })",
  },
  {
    id: "guard",
    name: "拦截重复请求",
    icon: <OpenAI size={14} />,
    meta: "GPT-5 · +9 −1 · 1 个文件 · 41/42 通过",
    output:
      "在内存中记录进行中的付款请求，重试时复用原来的请求。\nif (pending.has(id)) return pending.get(id)\n未通过：重试请求发给了另一台服务器。",
  },
  {
    id: "lock",
    name: "锁定订单行",
    icon: <Gemini.Color size={14} />,
    meta: "Gemini Pro · +31 −6 · 4 个文件 · 42/42 通过",
    output:
      "发起扣款前先锁定订单，避免两个请求同时付款。\nSELECT id FROM orders WHERE id = $1 FOR UPDATE",
  },
  {
    id: "stop",
    name: "关闭重试",
    icon: <Grok size={14} />,
    meta: "Grok · +2 −14 · 2 个文件 · 39/42 通过",
    output: "支付请求失败后不再自动重试。\nmaxRetries: 0\n未通过：弱网恢复后的 3 个支付用例。",
  },
  {
    id: "event",
    name: "回调去重",
    icon: <Claude.Color size={14} />,
    meta: "Claude Sonnet · +24 −3 · 2 个文件 · 42/42 通过",
    output:
      "记录已处理的支付回调，收到重复事件时直接确认，避免重复发货。\nif (await seen(event.id)) return 200",
  },
  {
    id: "state",
    name: "支付状态机",
    icon: <OpenAI size={14} />,
    meta: "GPT-5 · +95 −17 · 7 个文件 · 42/42 通过",
    output: "新增支付中、已扣款和已撤销状态，在回调时校验订单是否允许切换状态。",
  },
  {
    id: "click",
    name: "按钮防抖",
    icon: <Gemini.Color size={14} />,
    meta: "Gemini Pro · +8 −2 · 1 个文件 · 38/42 通过",
    output: "提交后暂停支付按钮两秒，避免连续点击。\n未通过：后台任务重试与跨设备支付。",
  },
  {
    id: "refund",
    name: "事后退款",
    icon: <Grok size={14} />,
    meta: "Grok · +38 −0 · 2 个文件 · 42/42 通过",
    output: "每天结算时对账，将同一订单的第二笔付款退回原账户。用户会暂时看到两条扣款记录。",
  },
];

export const PAYMENT_DECISIONS: [string, JudgeVerdict][] = [
  [
    "0:0",
    {
      winner: "key",
      scores: [9.1, 6.2],
      reason: "幂等键对所有服务实例都生效，内存里的记录只能保护当前实例。",
    },
  ],
  [
    "0:1",
    {
      winner: "lock",
      scores: [8.3, 4.1],
      reason: "行锁保留了弱网重试能力，关闭重试会让部分付款失败。",
    },
  ],
  [
    "0:2",
    { winner: "event", scores: [8.7, 7.2], reason: "两者都处理了重复回调，事件去重改动更少。" },
  ],
  [
    "0:3",
    {
      winner: "refund",
      scores: [3.8, 5.1],
      reason: "退款至少能纠正后台重试产生的重复扣款，按钮防抖只对连续点击有效。",
    },
  ],
  [
    "1:0",
    {
      winner: "key",
      scores: [9.2, 8],
      reason: "扣款成功后如果服务在写库前中断，行锁就会释放，幂等键仍能防止再次扣款。",
    },
  ],
  [
    "1:1",
    {
      winner: "event",
      scores: [8.8, 4.6],
      reason: "回调去重能即时避免重复履约，退款则要等到账单结算。",
    },
  ],
  [
    "2:0",
    {
      winner: "key",
      scores: [9.4, 8.6],
      reason: "支付幂等键能在请求重试时阻止第二次扣款。回调去重只能避免重复发货，可以单独补上。",
    },
  ],
];

export const NOTICE_CONTENDERS: Contender[] = [
  { id: "brief", name: "简短通知", output: "今晚 22 点暂停导出。" },
  { id: "window", name: "维护时间", output: "今晚 22:00 至 22:30 暂停导出，其他功能照常使用。" },
  {
    id: "action",
    name: "操作指引",
    output: "今晚 22:00 至 22:30 暂停导出。如需报表，请提前下载。",
  },
  { id: "reason", name: "说明原因", output: "因数据迁移，今晚将暂停部分服务。" },
];

export const NOTICE_STREAM: [string, JudgeVerdict][] = [
  ["0:0", { winner: "window", reason: "同时说明了结束时间与影响范围。" }],
  ["0:1", { winner: "action", reason: "读者能据此提前准备报表。" }],
  ["1:0", { winner: "action", reason: "保留完整维护时段，还给出了可立即执行的建议。" }],
];

const COPY_OPTIONS = [
  "立即获取",
  "下载报表",
  "保存文件",
  "导出数据",
  "导出为表格",
  "开始下载",
  "生成报表",
  "导出明细",
  "下载 CSV",
  "另存为",
  "导出 CSV",
  "获取副本",
  "下载明细",
  "保存结果",
  "导出明细 CSV",
  "打包下载",
];

export const COPY_CONTENDERS: Contender[] = COPY_OPTIONS.map((label, index) => ({
  id: String(index),
  name: `文案 ${index + 1}`,
  meta: `${label.length} 个字符`,
  output: label,
}));

export const COPY_VERDICTS: Record<string, JudgeVerdict> = {
  "0:0": { winner: "1", reason: "说清了要下载的内容。" },
  "0:1": { winner: "3", reason: "指明了导出数据的动作。" },
  "0:2": { winner: "4", reason: "提前说明结果是表格。" },
  "0:3": { winner: "7", reason: "符合导出已有明细的操作。" },
  "0:4": { winner: "8", reason: "指明下载文件的格式。" },
  "0:5": { winner: "10", reason: "清楚说明导出格式。" },
  "0:6": { winner: "12", reason: "比泛指结果更精确。" },
  "0:7": { winner: "14", reason: "只导出一个文件，无需打包。" },
  "1:0": { winner: "1", reason: "报表比数据更具体。" },
  "1:1": { winner: "7", reason: "突出了用户正在查看的明细。" },
  "1:2": { winner: "10", reason: "与当前工具栏的导出命令一致。" },
  "1:3": { winner: "14", reason: "同时指明导出范围和格式。" },
  "2:0": { winner: "7", reason: "导出的只有明细，不包括汇总。" },
  "2:1": { winner: "14", reason: "在格式之外也交代了文件内容。" },
  "3:0": { winner: "14", reason: "按钮仍能在一行内显示，并明确说明将导出 CSV 格式的明细。" },
};

/** 模拟评测服务返回的原始结构：字段命名与组件数据模型不同，由 adapter 负责转换 */
export interface EvalRunResponse {
  candidates: { run_id: string; model: string; latency_ms: number; answer: string }[];
  rounds: { slot: string; winner_run: string; rationale: string; points: [number, number] }[];
  in_progress?: string;
}

export const EVAL_RUN_RESPONSE: EvalRunResponse = {
  candidates: [
    {
      run_id: "r1",
      model: "claude-sonnet",
      latency_ms: 1840,
      answer: "Use an idempotency key per checkout.",
    },
    {
      run_id: "r2",
      model: "gpt-5",
      latency_ms: 1320,
      answer: "Cache in-flight requests in memory.",
    },
    {
      run_id: "r3",
      model: "gemini-pro",
      latency_ms: 2210,
      answer: "Lock the order row before charging.",
    },
    { run_id: "r4", model: "grok", latency_ms: 960, answer: "Disable automatic retries." },
  ],
  rounds: [
    { slot: "0:0", winner_run: "r1", rationale: "Works across instances.", points: [9.1, 6.4] },
    { slot: "0:1", winner_run: "r3", rationale: "Keeps retries safe.", points: [8.2, 4.0] },
  ],
  in_progress: "1:0",
};

export const toJudgeBracket = (response: EvalRunResponse): JudgeBracketData => ({
  contenders: response.candidates.map((run) => ({
    id: run.run_id,
    name: run.model,
    meta: `${(run.latency_ms / 1000).toFixed(1)} s`,
    output: run.answer,
  })),
  verdicts: Object.fromEntries(
    response.rounds.map((round) => [
      round.slot,
      { winner: round.winner_run, reason: round.rationale, scores: round.points },
    ]),
  ),
  judging: response.in_progress,
});
