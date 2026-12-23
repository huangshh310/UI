/**
 * AiChatAgentsScreen 展示站示例数据。
 */
import type { AiChatAgentsScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const AGENTS_SCREEN_SAMPLE_DATA: AiChatAgentsScreenData = {
  title: "Q3 多仓重构与发布前回归编排",
  subtitle: "4 个并行智能体协同推进结构迁移、接口适配、单测补齐与安全审计",
  runId: "RUN-2026-0418",
  messages: [
    {
      id: "ag-m1",
      role: "user",
      content: "并行完成计费接口版本升级、文档同步及全量端到端回归，遇到架构抉择直接向我提问。",
      timestamp: "11:02",
    },
    {
      id: "ag-m2",
      role: "coordinator",
      content:
        "已拆解为 24 个任务节点并分配给 4 个并行智能体。当前有 2 个节点处于阻塞等待状态，请点击左侧提问或右侧黄色点阵完成确认。",
      timestamp: "11:03",
    },
  ],
  blockers: [
    {
      id: "blk-dual-write",
      agentId: "agent-schema",
      agentName: "数据迁移代理",
      nodeId: "n-sc-4",
      nodeLabel: "切换计费快照表",
      question: "历史订单表仍有 3 个离线报表任务读取旧字段，切换时是否保留 14 天双写视图？",
      options: ["保留 14 天双写视图", "直接切换并同步改报表"],
      timestamp: "11:06",
    },
    {
      id: "blk-webhook",
      agentId: "agent-sec",
      agentName: "安全审计代理",
      nodeId: "n-sec-3",
      nodeLabel: "校验签名回退策略",
      question: "灰度期间发现 2 个旧客户端仍发送 v1 签名头，是否允许测试网临时兼容？",
      options: ["仅灰度集群允许兼容 48h", "统一拒绝 v1 签名"],
      timestamp: "11:08",
    },
  ],
  agents: [
    {
      id: "agent-schema",
      name: "数据迁移代理",
      role: "存储模型与索引升级",
      status: "blocked",
      nodes: [
        {
          id: "n-sc-1",
          label: "解析 Schema 差异",
          status: "done",
          duration: "14s",
          summary: "识别 5 处字段类型变更",
        },
        {
          id: "n-sc-2",
          label: "生成幂等迁移脚本",
          status: "done",
          duration: "22s",
          summary: "通过空库与存量库回放",
        },
        {
          id: "n-sc-3",
          label: "建立复合覆盖索引",
          status: "done",
          duration: "35s",
          summary: "查询 P95 降至 18ms",
        },
        {
          id: "n-sc-4",
          label: "切换计费快照表",
          status: "blocked",
          blockerId: "blk-dual-write",
          summary: "等待确认双写视图兼容周期",
        },
        {
          id: "n-sc-5",
          label: "核对账目一致性",
          status: "pending",
          summary: "解锁后自动执行全量对账",
        },
        { id: "n-sc-6", label: "清理临时影子表", status: "pending" },
      ],
    },
    {
      id: "agent-api",
      name: "接口适配代理",
      role: "网关契约与版本路由",
      status: "running",
      nodes: [
        { id: "n-api-1", label: "更新类型契约定义", status: "done", duration: "11s" },
        { id: "n-api-2", label: "实现 v2 计费响应映射", status: "done", duration: "28s" },
        { id: "n-api-3", label: "补充错误码兼容转换", status: "done", duration: "16s" },
        {
          id: "n-api-4",
          label: "运行契约快照测试",
          status: "running",
          duration: "31s",
          summary: "正在验证 42 组边界载荷",
        },
        { id: "n-api-5", label: "生成 OpenAPI 变更说明", status: "pending" },
        { id: "n-api-6", label: "推送灰度路由配置", status: "pending" },
      ],
    },
    {
      id: "agent-sec",
      name: "安全审计代理",
      role: "签名校验与权限扫描",
      status: "blocked",
      nodes: [
        { id: "n-sec-1", label: "检查越权访问边界", status: "done", duration: "19s" },
        { id: "n-sec-2", label: "扫描依赖供应链漏洞", status: "done", duration: "25s" },
        {
          id: "n-sec-3",
          label: "校验签名回退策略",
          status: "blocked",
          blockerId: "blk-webhook",
          summary: "等待决定 v1 签名灰度策略",
        },
        { id: "n-sec-4", label: "复核审计日志脱敏", status: "pending" },
        { id: "n-sec-5", label: "产出发布安全签章", status: "pending" },
        { id: "n-sec-6", label: "归档合规基线报告", status: "pending" },
      ],
    },
    {
      id: "agent-docs",
      name: "文档与示例代理",
      role: "变更日志与迁移指南",
      status: "done",
      nodes: [
        { id: "n-doc-1", label: "提取破坏性变更清单", status: "done", duration: "9s" },
        { id: "n-doc-2", label: "更新升级步骤指南", status: "done", duration: "15s" },
        { id: "n-doc-3", label: "校验示例代码类型", status: "done", duration: "18s" },
        { id: "n-doc-4", label: "核对双主题截图基准", status: "done", duration: "21s" },
        { id: "n-doc-5", label: "生成版本发布摘要", status: "done", duration: "8s" },
        { id: "n-doc-6", label: "提交文档预览链接", status: "done", duration: "6s" },
      ],
    },
  ],
};

export interface RawAgentRunBatch {
  batchName: string;
  batchCode: string;
  workers: {
    id: string;
    title: string;
    specialty: string;
    steps: {
      id: string;
      title: string;
      state: "done" | "running" | "blocked" | "pending";
      ask?: string;
    }[];
  }[];
}

export const RAW_AGENT_RUN_BATCH: RawAgentRunBatch = {
  batchName: "Adapter 接入 · 夜间自动化巡检",
  batchCode: "NIGHT-09",
  workers: [
    {
      id: "wk-perf",
      title: "性能巡检代理",
      specialty: "首屏与内存基线",
      steps: [
        { id: "st-1", title: "采集构建包体积", state: "done" },
        {
          id: "st-2",
          title: "比对历史性能基线",
          state: "blocked",
          ask: "主入口体积上升 4KB，是否允许跳过阈值告警继续发布？",
        },
        { id: "st-3", title: "输出巡检摘要", state: "pending" },
      ],
    },
    {
      id: "wk-a11y",
      title: "无障碍核查代理",
      specialty: "对比度与键盘焦点",
      steps: [
        { id: "st-4", title: "扫描浅色与深色对比度", state: "done" },
        { id: "st-5", title: "验证键盘焦点顺序", state: "running" },
      ],
    },
  ],
};
