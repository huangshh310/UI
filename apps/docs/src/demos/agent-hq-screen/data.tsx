/**
 * AgentHqScreen 展示站示例共用数据。
 */
import type { AgentHqScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const AGENT_HQ_SAMPLE_DATA: AgentHqScreenData = {
  title: "全局智能体指挥中心",
  subtitle: "实时联动追踪运行中智能体、关联项目与待你签批的关键交付产物",
  agents: [
    {
      id: "ag-ledger",
      name: "季度核算专员",
      role: "财务归集与异常对账",
      status: "needs_review",
      currentActivity: "已完成第三季度分区域营收对账，2 份草稿等待负责人签批",
      projectIds: ["prj-q3-review", "prj-audit-pack"],
      deliverableIds: ["del-q3-summary", "del-variance-note"],
      activeRunsCount: 2,
      updatedAtLabel: "1 分钟前",
      outputsSummary: "已核验 1,420 条结算记录，输出 2 份待签批交付文档。",
      logs: [
        {
          id: "lg-1",
          timestamp: "10:02:14",
          level: "info",
          message: "拉取华东、华南与华北结算流水",
        },
        {
          id: "lg-2",
          timestamp: "10:05:49",
          level: "warn",
          message: "检测到 2 笔跨期递延确认项，已自动生成差异说明",
        },
        {
          id: "lg-3",
          timestamp: "10:08:11",
          level: "success",
          message: "产出《Q3 营收核算简报草稿》并提交签批队列",
        },
      ],
    },
    {
      id: "ag-release",
      name: "发布验收巡检员",
      role: "灰度指标回归与文档编排",
      status: "running",
      currentActivity: "正在跟踪 v2.8 灰度集群延迟分布并同步更新客户升级清单",
      projectIds: ["prj-v28-launch"],
      deliverableIds: ["del-release-notes"],
      activeRunsCount: 3,
      updatedAtLabel: "刚刚",
      outputsSummary: "灰度 P95 延迟维持在 118ms，已草拟客户变更说明。",
      logs: [
        { id: "lg-4", timestamp: "10:06:02", level: "info", message: "校验 5% 灰度流量错误率基线" },
        {
          id: "lg-5",
          timestamp: "10:09:30",
          level: "success",
          message: "全部核心接口回归用例通过，更新发布说明版本",
        },
      ],
    },
    {
      id: "ag-research",
      name: "市场情报研究员",
      role: "行业动态聚合与竞品监测",
      status: "running",
      currentActivity: "正在整理第四季度渠道定价调研与区域客户访谈要点",
      projectIds: ["prj-q3-review", "prj-q4-plan"],
      deliverableIds: ["del-channel-brief"],
      activeRunsCount: 1,
      updatedAtLabel: "4 分钟前",
      outputsSummary: "已汇总 18 份访谈纪要，正在生成区域对比矩阵。",
      logs: [
        {
          id: "lg-6",
          timestamp: "09:58:40",
          level: "info",
          message: "归档 18 份客户访谈结构化记录",
        },
        { id: "lg-7", timestamp: "10:04:19", level: "info", message: "提炼华东区定价敏感度结论" },
      ],
    },
  ],
  projects: [
    {
      id: "prj-q3-review",
      name: "Q3 季度经营复盘",
      summary: "汇总各区域营收核算、渠道转化指标与季度复盘汇报材料",
      stage: "签批阶段",
      agentIds: ["ag-ledger", "ag-research"],
      deliverableIds: ["del-q3-summary", "del-channel-brief"],
      progressPercent: 86,
      updatedAtLabel: "1 分钟前",
    },
    {
      id: "prj-v28-launch",
      name: "v2.8 核心引擎发布",
      summary: "灰度流量稳定性巡检、兼容性测试与客户升级指南发布",
      stage: "灰度验收",
      agentIds: ["ag-release"],
      deliverableIds: ["del-release-notes"],
      progressPercent: 72,
      updatedAtLabel: "刚刚",
    },
    {
      id: "prj-audit-pack",
      name: "合规底稿归档包",
      summary: "跨期确认凭证与异常差异说明自动打包留痕",
      stage: "待确认",
      agentIds: ["ag-ledger"],
      deliverableIds: ["del-variance-note"],
      progressPercent: 94,
      updatedAtLabel: "3 分钟前",
    },
    {
      id: "prj-q4-plan",
      name: "Q4 区域增长策略",
      summary: "整合渠道定价反馈与重点行业客户拓展路线",
      stage: "调研中",
      agentIds: ["ag-research"],
      deliverableIds: ["del-channel-brief"],
      progressPercent: 48,
      updatedAtLabel: "6 分钟前",
    },
  ],
  deliverables: [
    {
      id: "del-q3-summary",
      title: "Q3 营收核算简报草稿",
      summary: "覆盖三大区域收入同比走势与核心费用归因，等待财务负责人签批",
      typeLabel: "财务简报",
      agentId: "ag-ledger",
      projectId: "prj-q3-review",
      status: "pending_sign_off",
      createdAtLabel: "10:08",
      previewSnippet: "Q3 净营收同比增长 14.6%，华东大区续费率提升至 96.2%。",
    },
    {
      id: "del-variance-note",
      title: "跨期递延确认差异说明",
      summary: "列明 2 笔跨月结算合同的凭证核销依据，等待签批归档",
      typeLabel: "审计底稿",
      agentId: "ag-ledger",
      projectId: "prj-audit-pack",
      status: "pending_sign_off",
      createdAtLabel: "10:05",
      previewSnippet: "两笔递延项合计 ¥42,800，均已附对应客户验收回执。",
    },
    {
      id: "del-release-notes",
      title: "v2.8 客户升级与兼容性指南",
      summary: "汇总新增配置项、默认阈值调整与平滑升级核对清单",
      typeLabel: "发布文档",
      agentId: "ag-release",
      projectId: "prj-v28-launch",
      status: "published",
      createdAtLabel: "10:09",
    },
    {
      id: "del-channel-brief",
      title: "区域渠道定价访谈纪要汇总",
      summary: "按行业规模拆分客户关注点与报价区间分布草稿",
      typeLabel: "调研报告",
      agentId: "ag-research",
      projectId: "prj-q4-plan",
      status: "draft",
      createdAtLabel: "10:04",
    },
  ],
};

export interface RawCommandBoardPayload {
  centerTitle: string;
  activeUnits: {
    unitId: string;
    label: string;
    mission: string;
    streamIds: string[];
    artifactIds: string[];
  }[];
  streams: { streamId: string; title: string; phase: string; pct: number }[];
  outputs: {
    outputId: string;
    name: string;
    summary: string;
    unitId: string;
    streamId: string;
    needsApproval: boolean;
  }[];
}

export const RAW_COMMAND_BOARD_PAYLOAD: RawCommandBoardPayload = {
  centerTitle: "夜间值守智能体总控台",
  activeUnits: [
    {
      unitId: "u-sec",
      label: "安全策略巡检员",
      mission: "核对夜间变更权限与告警白名单",
      streamIds: ["s-sec"],
      artifactIds: ["o-sec-1"],
    },
  ],
  streams: [{ streamId: "s-sec", title: "夜间发布安全守护", phase: "值守中", pct: 80 }],
  outputs: [
    {
      outputId: "o-sec-1",
      name: "权限变更核查签批单",
      summary: "已复核 4 条临时密钥申请，待值班负责人签批",
      unitId: "u-sec",
      streamId: "s-sec",
      needsApproval: true,
    },
  ],
};
