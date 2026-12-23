/**
 * AgentReleasesScreen 展示站示例共用数据。
 */
import type { AgentReleasesData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const AGENT_RELEASES_SAMPLE_DATA: AgentReleasesData = {
  title: "智能体灰度发布与版本对比",
  subtitle: "逐阶段放量验证成功率、延迟、成本与拦截率，核验质量门禁与 Prompt 行级变更",
  agentName: "售后工单协作智能体",
  releases: [
    {
      id: "rel-v240-rc2",
      version: "v2.4.0-rc2",
      baselineVersion: "v2.3.8",
      summary: "强化退款边界约束并压缩工具上下文检索长度",
      author: "林清晏",
      createdAt: "2026-12-22 10:15",
      status: "blocked",
      currentStageIndex: 0,
      stages: [
        {
          id: "stg-10",
          label: "10% 灰度",
          trafficPercent: 10,
          state: "active",
          completedAt: "10:18",
        },
        { id: "stg-50", label: "50% 放量", trafficPercent: 50, state: "pending" },
        { id: "stg-100", label: "100% 全量", trafficPercent: 100, state: "pending" },
      ],
      metrics: [
        {
          id: "metric-success",
          key: "success_rate",
          label: "任务成功率",
          unit: "%",
          baselineValue: 96.4,
          candidateValue: 98.2,
          higherIsBetter: true,
          thresholdLabel: "目标 >= 97.5%",
        },
        {
          id: "metric-latency",
          key: "latency",
          label: "P95 响应延迟",
          unit: "ms",
          baselineValue: 1480,
          candidateValue: 1190,
          higherIsBetter: false,
          thresholdLabel: "上限 <= 1400ms",
        },
        {
          id: "metric-cost",
          key: "cost",
          label: "单次运行成本",
          unit: " 分",
          baselineValue: 4.6,
          candidateValue: 3.7,
          higherIsBetter: false,
          thresholdLabel: "预算 <= 4.2 分",
        },
        {
          id: "metric-intercept",
          key: "interception_rate",
          label: "护栏拦截率",
          unit: "%",
          baselineValue: 1.2,
          candidateValue: 1.8,
          higherIsBetter: false,
          thresholdLabel: "波动上限 +0.3%",
        },
      ],
      gates: [
        {
          id: "gate-regression",
          name: "核心回归评测集通过率",
          category: "质量门禁",
          status: "passed",
          detail: "360 条售后工单回归样本通过率达 98.6%，未出现关键字段幻觉。",
          metricSummary: "98.6% >= 97.5%",
        },
        {
          id: "gate-latency",
          name: "P95 延迟与成本回归检查",
          category: "性能门禁",
          status: "passed",
          detail: "P95 延迟下降 290ms，单次运行成本节约 19.6%。",
          metricSummary: "-290ms · -19.6%",
        },
        {
          id: "gate-safety",
          name: "安全护栏拦截率漂移门禁",
          category: "安全门禁",
          status: "blocked",
          detail: "退款话术收紧后触发 0.6% 额外敏感词复核，需安全值班人工覆写或重新检查。",
          metricSummary: "+0.6% > +0.3%",
        },
      ],
      promptDiff: [
        {
          id: "diff-1",
          lineNumberBaseline: 14,
          lineNumberCandidate: 14,
          type: "unchanged",
          content: "在生成答复前，必须先调用 order.get_detail 核验实付金额与签收时间。",
        },
        {
          id: "diff-2",
          lineNumberBaseline: 15,
          type: "removed",
          content: "若知识库未检索到对应品类退换规则，可结合通用售后常识给出参考答复。",
        },
        {
          id: "diff-3",
          lineNumberCandidate: 15,
          type: "added",
          content: "若知识库未检索到对应品类退换规则，严禁自行推断，必须触发人工值班交接。",
        },
        {
          id: "diff-4",
          lineNumberCandidate: 16,
          type: "added",
          content: "调用知识检索工具时限制 topK=4，避免无关历史条目挤占上下文窗口。",
        },
        {
          id: "diff-5",
          lineNumberBaseline: 16,
          lineNumberCandidate: 17,
          type: "unchanged",
          content: "所有输出须遵循结构化 JSON 字段约束并附带来源单据编号。",
        },
      ],
    },
    {
      id: "rel-v238",
      version: "v2.3.8",
      baselineVersion: "v2.3.5",
      summary: "补齐跨境订单币种换算规则与超时重试回退",
      author: "周明远",
      createdAt: "2026-12-16 14:20",
      status: "promoted",
      currentStageIndex: 2,
      stages: [
        {
          id: "stg-238-1",
          label: "10% 灰度",
          trafficPercent: 10,
          state: "completed",
          completedAt: "14:30",
        },
        {
          id: "stg-238-2",
          label: "50% 放量",
          trafficPercent: 50,
          state: "completed",
          completedAt: "15:10",
        },
        {
          id: "stg-238-3",
          label: "100% 全量",
          trafficPercent: 100,
          state: "completed",
          completedAt: "16:00",
        },
      ],
      metrics: [
        {
          id: "metric-238-success",
          key: "success_rate",
          label: "任务成功率",
          unit: "%",
          baselineValue: 95.3,
          candidateValue: 96.4,
          higherIsBetter: true,
        },
        {
          id: "metric-238-latency",
          key: "latency",
          label: "P95 响应延迟",
          unit: "ms",
          baselineValue: 1510,
          candidateValue: 1480,
          higherIsBetter: false,
        },
        {
          id: "metric-238-cost",
          key: "cost",
          label: "单次运行成本",
          unit: " 分",
          baselineValue: 4.9,
          candidateValue: 4.6,
          higherIsBetter: false,
        },
        {
          id: "metric-238-intercept",
          key: "interception_rate",
          label: "护栏拦截率",
          unit: "%",
          baselineValue: 1.5,
          candidateValue: 1.2,
          higherIsBetter: false,
        },
      ],
      gates: [
        {
          id: "gate-238-all",
          name: "全量质量与合规门禁",
          category: "质量门禁",
          status: "passed",
          detail: "全部回归测试与币种精度校验均满足上线标准。",
          metricSummary: "3/3 通过",
        },
      ],
      promptDiff: [
        {
          id: "diff-238-1",
          lineNumberBaseline: 21,
          type: "removed",
          content: "金额默认按人民币展示。",
        },
        {
          id: "diff-238-2",
          lineNumberCandidate: 21,
          type: "added",
          content: "金额须保留订单原始币种代码与两位小数精度。",
        },
      ],
    },
  ],
};

export interface RawReleasePipelineSnapshot {
  pipelineTitle: string;
  targetAgent: string;
  tag: string;
  prevTag: string;
  note: string;
  owner: string;
  stagePct: number;
  successPair: readonly [number, number];
  latencyPair: readonly [number, number];
  removedLine: string;
  addedLine: string;
}

export const RAW_RELEASE_PIPELINE_SNAPSHOT: RawReleasePipelineSnapshot = {
  pipelineTitle: "生产发布流水线快照",
  targetAgent: "财务稽核智能体",
  tag: "v1.9.0-canary",
  prevTag: "v1.8.4",
  note: "引入发票税额交叉核对提示词模板",
  owner: "发布机器人",
  stagePct: 10,
  successPair: [97.1, 98.8],
  latencyPair: [1320, 1210],
  removedLine: "仅核验发票抬头与开票日期一致性。",
  addedLine: "同步核验发票抬头、税号、税率及不含税金额交叉勾稽。",
};
