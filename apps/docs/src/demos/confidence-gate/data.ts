import type { ConfidenceGateData, ConfidenceGateDecision } from "@matt-ui/motion";

const BUCKET_BLUEPRINT: readonly {
  scores: readonly number[];
  wrongIndices: readonly number[];
  prediction: string;
}[] = [
  { scores: [0.51, 0.52, 0.53, 0.54], wrongIndices: [0, 2], prediction: "intent: refund_dispute" },
  { scores: [0.56, 0.57, 0.58, 0.59], wrongIndices: [0, 1], prediction: "intent: cancel_account" },
  { scores: [0.61, 0.62, 0.63, 0.64], wrongIndices: [1, 3], prediction: "intent: billing_claim" },
  { scores: [0.66, 0.67, 0.68, 0.69], wrongIndices: [1], prediction: "intent: seat_transfer" },
  { scores: [0.71, 0.72, 0.73, 0.74], wrongIndices: [2], prediction: "intent: invoice_split" },
  { scores: [0.76, 0.77, 0.78, 0.79], wrongIndices: [1], prediction: "intent: partial_refund" },
  { scores: [0.81, 0.82, 0.83, 0.84], wrongIndices: [2], prediction: "intent: policy_exception" },
  {
    scores: [0.85, 0.86, 0.86, 0.87, 0.87, 0.88, 0.88, 0.88, 0.89, 0.89, 0.89],
    wrongIndices: [],
    prediction: "intent: update_address",
  },
  {
    scores: [0.9, 0.9, 0.91, 0.91, 0.91, 0.92, 0.92, 0.92, 0.93, 0.93, 0.93, 0.94, 0.94, 0.94],
    wrongIndices: [],
    prediction: "intent: order_status",
  },
  {
    scores: [
      0.95, 0.95, 0.95, 0.96, 0.96, 0.96, 0.96, 0.97, 0.97, 0.97, 0.97, 0.98, 0.98, 0.98, 0.98,
      0.99, 0.99, 0.99,
    ],
    wrongIndices: [],
    prediction: "intent: invoice_reissue",
  },
];

const INITIAL_LATEST: ConfidenceGateDecision = {
  id: "cg-72",
  score: 0.86,
  prediction: "intent: update_address",
  correct: true,
  sourceName: "工单邮箱",
  sourceIcon: "mail",
  arrivedLabel: "刚刚到达",
  title: "变更收货地址申请",
  body: "我们上周刚搬迁到新办公地点，请将订单 #5240 的收货地址更改为高新南区榆林路 14 号。",
};

const buildSeedDecisions = (): readonly ConfidenceGateDecision[] => {
  const list: ConfidenceGateDecision[] = [];
  let seq = 1;
  for (const group of BUCKET_BLUEPRINT) {
    const wrongSet = new Set(group.wrongIndices);
    group.scores.forEach((score, idx) => {
      list.push({
        id: `cg-${String(seq).padStart(2, "0")}`,
        score,
        prediction: group.prediction,
        correct: !wrongSet.has(idx),
      });
      seq += 1;
    });
  }
  list.push(INITIAL_LATEST);
  return list;
};

export const CONFIDENCE_GATE_INITIAL_DECISIONS: readonly ConfidenceGateDecision[] =
  buildSeedDecisions();

export const CONFIDENCE_GATE_STREAM_EVENTS: readonly Omit<ConfidenceGateDecision, "id">[] = [
  {
    score: 0.68,
    prediction: "intent: partial_refund",
    correct: false,
    sourceName: "在线会话",
    sourceIcon: "chat",
    arrivedLabel: "刚刚到达",
    title: "拆单部分退款核对",
    body: "订单内包含两项定制耗材与一项标准配件，希望只退还其中未拆封配件并保留原有满减优惠。",
  },
  {
    score: 0.94,
    prediction: "intent: invoice_reissue",
    correct: true,
    sourceName: "工单邮箱",
    sourceIcon: "mail",
    arrivedLabel: "刚刚到达",
    title: "重发季度电子普票",
    body: "财务邮箱拦截了上月开具的 PDF 附件，请将订单 #6091 的电子发票重新发送至对账邮箱。",
  },
  {
    score: 0.74,
    prediction: "intent: seat_transfer",
    correct: true,
    sourceName: "售后工单",
    sourceIcon: "ticket",
    arrivedLabel: "刚刚到达",
    title: "跨主体工作区席位划转",
    body: "子公司合并后需把 18 个年度席位迁移至母公司主工作区，并保留历史审计记录与访问权限。",
  },
  {
    score: 0.91,
    prediction: "intent: order_status",
    correct: true,
    sourceName: "在线会话",
    sourceIcon: "chat",
    arrivedLabel: "刚刚到达",
    title: "查询冷链包裹派送进度",
    body: "订单 #5812 显示昨日已到达分拨中心，请确认今日下午四点前能否完成签收。",
  },
  {
    score: 0.63,
    prediction: "intent: policy_exception",
    correct: false,
    sourceName: "事件回调",
    sourceIcon: "webhook",
    arrivedLabel: "刚刚到达",
    title: "超期七日无理由退换申诉",
    body: "客户签收满十天后因出差延误提出退货，附带物流延迟签收截图，需人工复核例外额度。",
  },
  {
    score: 0.89,
    prediction: "intent: update_address",
    correct: true,
    sourceName: "工单邮箱",
    sourceIcon: "mail",
    arrivedLabel: "刚刚到达",
    title: "修改备用签收人与电话",
    body: "原收件人本周外出培训，请把订单 #6144 的联系电话更新为值班前台分机并备注工作日派送。",
  },
];

export const CONFIDENCE_GATE_SAMPLE_DATA: ConfidenceGateData = {
  model: {
    name: "意图门禁",
    subtitle: "识别意图并按阈值分流",
  },
  decisions: CONFIDENCE_GATE_INITIAL_DECISIONS,
  autoTarget: {
    title: "自动执行",
    subtitle: "自动退款、回复或分流",
  },
  humanTarget: {
    title: "人工复核",
    subtitle: "支持值守组",
  },
};
