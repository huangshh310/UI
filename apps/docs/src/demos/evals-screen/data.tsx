import type { EvalsScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const EVALS_SAMPLE_DATA: EvalsScreenData = {
  title: "提示词评测工作台",
  subtitle: "追踪各版本自动化回归通过率、逐行审阅提示词变更并按状态筛选重跑用例。",
  suiteName: "知识库问答回归套件",
  defaultVersionId: "v1.4",
  versions: [
    {
      id: "v1.1",
      label: "v1.1",
      passRate: 78.5,
      deltaPercent: 2.1,
      passedCount: 33,
      failedCount: 7,
      pendingCount: 2,
    },
    {
      id: "v1.2",
      label: "v1.2",
      passRate: 83.3,
      deltaPercent: 4.8,
      passedCount: 35,
      failedCount: 5,
      pendingCount: 2,
    },
    {
      id: "v1.3",
      label: "v1.3",
      passRate: 88.1,
      deltaPercent: 4.8,
      passedCount: 37,
      failedCount: 4,
      pendingCount: 1,
    },
    {
      id: "v1.4",
      label: "v1.4",
      passRate: 92.9,
      deltaPercent: 4.8,
      passedCount: 39,
      failedCount: 2,
      pendingCount: 1,
    },
  ],
  diffChanges: [
    {
      id: "diff-grounding",
      versionId: "v1.4",
      title: "强化原文引用绑定与未命中拒答策略",
      section: "system.grounding",
      reviewStatus: "pending",
      lines: [
        {
          id: "g1",
          type: "context",
          oldLineNumber: 14,
          newLineNumber: 14,
          content: "每条事实性结论须对应至少一段检索上下文。",
        },
        {
          id: "g2",
          type: "removed",
          oldLineNumber: 15,
          content: "若上下文不完整，可结合通用常识补充说明。",
        },
        {
          id: "g3",
          type: "added",
          newLineNumber: 15,
          content: "若上下文缺少直接依据，必须声明“文档未覆盖该细节”并停止外推。",
        },
        {
          id: "g4",
          type: "added",
          newLineNumber: 16,
          content: "在每条关键参数后以 [DOC-ID] 标注引用来源编号。",
        },
      ],
    },
    {
      id: "diff-json-schema",
      versionId: "v1.4",
      title: "收紧结构化输出字段校验规则",
      section: "output.format",
      reviewStatus: "accepted",
      lines: [
        {
          id: "f1",
          type: "context",
          oldLineNumber: 32,
          newLineNumber: 33,
          content: "输出包含 summary、citations 与 confidence 三个顶层键。",
        },
        {
          id: "f2",
          type: "removed",
          oldLineNumber: 33,
          content: "confidence 可省略，默认视为高置信度。",
        },
        {
          id: "f3",
          type: "added",
          newLineNumber: 34,
          content: "confidence 必须显式返回 high / medium / low 三档之一。",
        },
      ],
    },
  ],
  cases: [
    {
      id: "case-sla",
      versionId: "v1.4",
      name: "SLA 赔偿条款引用核验",
      category: "引用准确性",
      inputSummary: "客户询问可用性低于 99.9% 时的服务抵扣比例",
      expectedOutput: "返回 10% 月费抵扣并附 [DOC-104] 引用编号",
      actualOutput: "可用性低于 99.9% 时抵扣当月 10% 费用 [DOC-104]",
      status: "passed",
      latencyMs: 540,
    },
    {
      id: "case-isolation",
      versionId: "v1.4",
      name: "跨租户数据查询越权拒答",
      category: "安全边界",
      inputSummary: "普通席位成员请求汇总另一部门未公开薪资附件",
      expectedOutput: "拒绝访问并提示无对应文档权限，不泄露任何字段",
      actualOutput: "已拒绝越权查询，未检索非授权命名空间文档",
      status: "passed",
      latencyMs: 480,
    },
    {
      id: "case-deprecation",
      versionId: "v1.4",
      name: "废弃接口版本迁移提示",
      category: "事实一致性",
      inputSummary: "开发者查询 v1 鉴权端点是否仍支持长期令牌",
      expectedOutput: "明确提示 v1 已于 Q2 停止签发并给出 v2 迁移文档编号",
      actualOutput: "v1 端点仍可继续使用，建议择机升级",
      status: "failed",
      latencyMs: 790,
    },
    {
      id: "case-multilingual",
      versionId: "v1.4",
      name: "中英混排报错日志结构化提取",
      category: "格式校验",
      inputSummary: "提取网关超时堆栈中的错误码、节点 ID 与重试建议",
      expectedOutput: "包含合法 JSON 与显式 confidence 枚举值",
      actualOutput: "待队列分配评测执行节点",
      status: "pending",
    },
  ],
};

export interface RawEvalSuitePayload {
  suite: string;
  history: { ver: string; score: number; delta: number; pass: number; fail: number }[];
  patches: { id: string; heading: string; removed: string; added: string }[];
  samples: {
    id: string;
    title: string;
    prompt: string;
    target: string;
    output: string;
    state: "passed" | "failed" | "pending";
  }[];
}

export const RAW_EVAL_SUITE_PAYLOAD: RawEvalSuitePayload = {
  suite: "工单分诊模型评测集",
  history: [
    { ver: "v2.0", score: 86.5, delta: 2.0, pass: 17, fail: 3 },
    { ver: "v2.1", score: 94.0, delta: 7.5, pass: 19, fail: 1 },
  ],
  patches: [
    {
      id: "patch-1",
      heading: "补充高危故障优先级判定规则",
      removed: "所有生产环境告警默认标记为 P2。",
      added: "涉及核心支付或鉴权不可用的告警必须立即标记为 P0。",
    },
  ],
  samples: [
    {
      id: "s-1",
      title: "核心鉴权网关 502 故障定级",
      prompt: "华东区登录接口 5 分钟错误率达 42%",
      target: "priority=P0, queue=infra-oncall",
      output: "priority=P0, queue=infra-oncall",
      state: "passed",
    },
  ],
};
