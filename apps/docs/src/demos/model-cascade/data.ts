import type { ModelCascadeData, ModelCascadeRequest, ModelCascadeTier } from "@matt-ui/motion";

export const MODEL_CASCADE_TIERS: readonly ModelCascadeTier[] = [
  {
    id: "fast",
    name: "极速抽取模型",
    subtitle: "结构化字段抽取",
    kind: "model",
    tone: "blue",
    latencyMs: 0.4,
    costPer1k: 0.02,
  },
  {
    id: "large",
    name: "大型推理模型",
    subtitle: "处理复杂非标票据",
    kind: "model",
    tone: "purple",
    latencyMs: 2100,
    costPer1k: 9,
  },
  {
    id: "human",
    name: "财务复核组",
    subtitle: "复核剩余疑难单据",
    kind: "person",
    tone: "pink",
    latencyMs: 360_000,
    costPer1k: 1400,
  },
];

const INITIAL_LATEST: ModelCascadeRequest = {
  id: "mc-96",
  tierId: "fast",
  output: "total: $18.40",
  sourceName: "财务归档夹",
  sourceIcon: "folder",
  arrivedLabel: "刚刚到达",
  title: "收据 — 精品手冲咖啡",
  body: "尾号 4421 银行卡，2 项商品，12 月 16 日 09:41 支付完成。",
};

const SEED_COUNTS: readonly { tierId: string; count: number; prefix: string }[] = [
  { tierId: "fast", count: 81, prefix: "total: $" },
  { tierId: "large", count: 9, prefix: "invoice: $" },
  { tierId: "human", count: 5, prefix: "review: #" },
];

const buildInitialRequests = (): readonly ModelCascadeRequest[] => {
  const list: ModelCascadeRequest[] = [];
  let seq = 1;
  for (const group of SEED_COUNTS) {
    for (let i = 0; i < group.count; i += 1) {
      const amount = (14 + ((seq * 7) % 85) + (seq % 10) * 0.1).toFixed(2);
      list.push({
        id: `mc-${String(seq).padStart(2, "0")}`,
        tierId: group.tierId,
        output:
          group.tierId === "human" ? `${group.prefix}${2020 + seq}` : `${group.prefix}${amount}`,
      });
      seq += 1;
    }
  }
  list.push(INITIAL_LATEST);
  return list;
};

export const MODEL_CASCADE_INITIAL_REQUESTS: readonly ModelCascadeRequest[] =
  buildInitialRequests();

export const MODEL_CASCADE_STREAM_EVENTS: readonly Omit<ModelCascadeRequest, "id">[] = [
  {
    tierId: "large",
    output: "total: $1,240.00",
    sourceName: "票据收件箱",
    sourceIcon: "inbox",
    arrivedLabel: "刚刚到达",
    title: "货运发票 #7731 · 东海物流",
    body: "包含两段干线运费与港口滞箱补贴，扫描件含手写批注，已升级大型推理模型完成核对。",
  },
  {
    tierId: "fast",
    output: "total: $36.80",
    sourceName: "财务归档夹",
    sourceIcon: "folder",
    arrivedLabel: "刚刚到达",
    title: "差旅打车电子收据 #9104",
    body: "标准增值税电子普通发票，起止里程、税额与开票日期字段完整，极速模型直接抽取完成。",
  },
  {
    tierId: "human",
    output: "review: tax_split",
    sourceName: "票据收件箱",
    sourceIcon: "mail",
    arrivedLabel: "刚刚到达",
    title: "跨境采购单 #2026-77 · 远帆制造",
    body: "附带双币种关税折让与手签补充条款，两级模型均标记低置信，已派发财务复核组确认入账。",
  },
  {
    tierId: "fast",
    output: "total: $18.40",
    sourceName: "财务归档夹",
    sourceIcon: "folder",
    arrivedLabel: "刚刚到达",
    title: "收据 — 精品手冲咖啡",
    body: "尾号 4421 银行卡，2 项商品，12 月 16 日 09:41 支付完成。",
  },
  {
    tierId: "fast",
    output: "total: $215.00",
    sourceName: "票据收件箱",
    sourceIcon: "file",
    arrivedLabel: "刚刚到达",
    title: "办公耗材结算单 #4419 · 晨光文具",
    body: "标准打印纸与装订夹清单共 4 项，金额合计与税率一致，第 1 级早退完成自动归档。",
  },
  {
    tierId: "large",
    output: "total: $4,680.00",
    sourceName: "票据收件箱",
    sourceIcon: "webhook",
    arrivedLabel: "刚刚到达",
    title: "云主机季度结算账单 #2026-Q4",
    body: "多区域带宽折抵与预留实例抵扣混排，升级大型推理模型拆解明细并回填成本中心。",
  },
];

export const MODEL_CASCADE_SAMPLE_DATA: ModelCascadeData = {
  tiers: MODEL_CASCADE_TIERS,
  requests: MODEL_CASCADE_INITIAL_REQUESTS,
};
