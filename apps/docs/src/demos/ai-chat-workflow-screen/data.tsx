/**
 * AiChatWorkflowScreen 展示站示例共用数据。
 */
import type { AiChatWorkflowData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const WORKFLOW_SCREEN_SAMPLE_DATA: AiChatWorkflowData = {
  title: "高优工单自动分派流",
  subtitle: "根据客户等级与所属区域自动路由值班响应队列",
  environment: "sandbox",
  messages: [
    {
      id: "wf-m1",
      role: "user",
      author: "林澈",
      timestamp: "10:12",
      content:
        "搭建一条高优工单分派自动化：监听 P1/P2 工单，按区域匹配值班群，缺失区域时回退至默认队列。",
    },
    {
      id: "wf-m2",
      role: "assistant",
      author: "流程助手",
      timestamp: "10:13",
      content:
        "已生成 3 步工作流并用 3 条样例数据跑完初测。样例 #3 因缺少 region 字段触发映射异常，应用下方建议修复后重新测试即可解锁生产审批。",
      fixId: "fix-region-default",
    },
  ],
  fixes: [
    {
      id: "fix-region-default",
      title: "补充 region 字段缺省兜底",
      description: "当工单事件未携带 region 字段时自动回退为 apac-default，防止条件路由中断。",
      targetNodeId: "wf-node-map",
      targetRowIds: ["wf-row-3"],
      patchPreview: "region = payload.region ?? 'apac-default'",
    },
  ],
  nodes: [
    {
      id: "wf-node-trigger",
      kind: "trigger",
      title: "接收高优工单事件",
      connector: "工单事件总线",
      status: "passed",
      latencyMs: 16,
      summary: "订阅 priority 为 P1 或 P2 的新建工单消息",
      edgeLabel: "字段标准化",
      configPairs: [
        { key: "事件主题", value: "tickets.created" },
        { key: "过滤条件", value: "priority in [P1, P2]" },
      ],
    },
    {
      id: "wf-node-map",
      kind: "transform",
      title: "映射客户所属区域",
      connector: "规则变换引擎",
      status: "failed",
      latencyMs: 32,
      summary: "将客户元数据中的区域码映射为目标值班组标识",
      fixId: "fix-region-default",
      edgeLabel: "路由分派",
      configPairs: [
        { key: "源字段", value: "payload.region" },
        { key: "目标字段", value: "route.teamId" },
      ],
    },
    {
      id: "wf-node-action",
      kind: "action",
      title: "推送值班响应卡片",
      connector: "值班消息通道",
      status: "idle",
      summary: "向命中区域的值班频道发送可认领工单卡片并启动 SLA 计时",
      configPairs: [
        { key: "通知模板", value: "incident-card-v2" },
        { key: "超时升级", value: "15m" },
      ],
    },
  ],
  sampleRows: [
    {
      id: "wf-row-1",
      label: "样例 #1 · 华东企业客户 P1",
      inputSummary: "ticket=TK-8841, priority=P1, region=cn-east",
      outputSummary: "已派发至 oncall-cn-east（耗时 48 ms）",
      status: "passed",
    },
    {
      id: "wf-row-2",
      label: "样例 #2 · 欧洲计费告警 P1",
      inputSummary: "ticket=TK-8842, priority=P1, region=eu-central",
      outputSummary: "已派发至 oncall-eu-central（耗时 51 ms）",
      status: "passed",
    },
    {
      id: "wf-row-3",
      label: "样例 #3 · 缺省区域工单 P2",
      inputSummary: "ticket=TK-8843, priority=P2, region=null",
      status: "failed",
      errorMessage: "映射节点抛错：payload.region 不能为空",
      resolvedByFixId: "fix-region-default",
    },
  ],
  quickPrompts: ["补充 15 分钟未认领升级节点", "增加夜间值班静默规则"],
};

export interface RawAutomationDraft {
  flowName: string;
  summary: string;
  steps: {
    key: string;
    kind: "trigger" | "condition" | "transform" | "action";
    name: string;
    ok: boolean;
  }[];
  dryRuns: { id: string; caseName: string; input: string; ok: boolean; err?: string }[];
}

export const RAW_AUTOMATION_DRAFT: RawAutomationDraft = {
  flowName: "合同续签提醒流水线",
  summary: "合同到期前 30 天自动生成续签任务并通知客户经理",
  steps: [
    { key: "s-1", kind: "trigger", name: "每日合同扫描器", ok: true },
    { key: "s-2", kind: "condition", name: "校验剩余天数 <= 30", ok: true },
    { key: "s-3", kind: "action", name: "创建续签跟进待办", ok: true },
  ],
  dryRuns: [
    {
      id: "dr-1",
      caseName: "样本 A · 企业年度合同",
      input: "daysLeft=18, tier=enterprise",
      ok: true,
    },
    { id: "dr-2", caseName: "样本 B · 季度订阅合同", input: "daysLeft=29, tier=growth", ok: true },
  ],
};
