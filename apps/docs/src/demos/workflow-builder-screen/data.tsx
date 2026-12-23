/**
 * WorkflowBuilderScreen 展示站示例共用数据。
 */
import type { WorkflowBuilderData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const WORKFLOW_BUILDER_SAMPLE_DATA: WorkflowBuilderData = {
  title: "客户工单智能分流流水线",
  subtitle: "事件监听 → 数据清洗 → 条件分流 → 推理归类 → 值班派单",
  nodes: [
    {
      id: "wb-trigger",
      kind: "trigger",
      name: "工单创建触发器",
      description: "订阅客户支持系统新建工单事件",
      x: 32,
      y: 136,
      estimatedMs: 18,
      params: [
        { key: "topic", label: "事件主题", value: "support.ticket.created" },
        { key: "filter", label: "来源过滤", value: "enterprise" },
      ],
    },
    {
      id: "wb-transform",
      kind: "transform",
      name: "客户档案补全",
      description: "标准化区域编码并关联服务等级协议",
      x: 296,
      y: 136,
      estimatedMs: 36,
      params: [
        { key: "lookupKey", label: "关联主键", value: "account_id" },
        { key: "fallbackRegion", label: "缺省区域", value: "cn-east" },
      ],
    },
    {
      id: "wb-ai",
      kind: "ai",
      name: "意图与紧急度推理",
      description: "输出问题分类、置信度及建议处理摘要",
      x: 560,
      y: 64,
      estimatedMs: 112,
      params: [
        { key: "threshold", label: "置信度阈值", value: "0.85" },
        { key: "maxTokens", label: "摘要上限", value: "256" },
      ],
    },
    {
      id: "wb-condition",
      kind: "condition",
      name: "高优SLA条件分支",
      description: "判断是否命中 P1 告警或大客户通道",
      x: 560,
      y: 220,
      estimatedMs: 22,
      params: [
        { key: "expression", label: "分支表达式", value: "priority == 'P1' || tier == 'S'" },
      ],
    },
    {
      id: "wb-action",
      kind: "action",
      name: "派发值班响应卡片",
      description: "向目标区域值班群投递认领卡片",
      x: 824,
      y: 136,
      estimatedMs: 48,
      params: [
        { key: "channel", label: "目标队列", value: "oncall-enterprise" },
        { key: "escalateAfter", label: "超时升级", value: "15m" },
      ],
    },
  ],
  edges: [
    { id: "wb-e1", sourceId: "wb-trigger", targetId: "wb-transform", label: "原始事件" },
    { id: "wb-e2", sourceId: "wb-transform", targetId: "wb-ai", label: "语义分析" },
    { id: "wb-e3", sourceId: "wb-transform", targetId: "wb-condition", label: "规则判断" },
    { id: "wb-e4", sourceId: "wb-ai", targetId: "wb-action", label: "置信达标" },
    { id: "wb-e5", sourceId: "wb-condition", targetId: "wb-action", label: "高优直达" },
  ],
};

export interface RawFlowBlueprint {
  blueprintTitle: string;
  nodes: {
    key: string;
    category: "trigger" | "condition" | "transform" | "ai" | "action";
    label: string;
    col: number;
    row: number;
    latency: number;
  }[];
  links: { from: string; to: string; tag?: string }[];
}

export const RAW_FLOW_BLUEPRINT: RawFlowBlueprint = {
  blueprintTitle: "周报自动汇总编排图",
  nodes: [
    { key: "n1", category: "trigger", label: "每周五定时触发", col: 0, row: 0, latency: 14 },
    { key: "n2", category: "transform", label: "聚合交付指标", col: 1, row: 0, latency: 45 },
    { key: "n3", category: "ai", label: "生成风险摘要", col: 2, row: 0, latency: 132 },
    { key: "n4", category: "action", label: "推送团队简报", col: 3, row: 0, latency: 38 },
  ],
  links: [
    { from: "n1", to: "n2", tag: "拉取明细" },
    { from: "n2", to: "n3", tag: "结构化输入" },
    { from: "n3", to: "n4", tag: "归档发送" },
  ],
};
