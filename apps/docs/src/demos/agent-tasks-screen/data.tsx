/**
 * AgentTasksScreen 展示站示例共用数据。
 */
import type { AgentTasksScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const AGENT_TASKS_SAMPLE_DATA: AgentTasksScreenData = {
  title: "任务进展",
  subtitle: "按项目安静跟进正在推进的事务，点击任意任务查看完整过程与已生成产物",
  projects: [
    {
      id: "prj-q3-ops",
      name: "第三季度经营复盘",
      description: "营收核对、差异解释与管理层简报材料",
    },
    {
      id: "prj-autumn-release",
      name: "秋季版本发布",
      description: "客户通知邮件、升级指南与支持团队 FAQ",
    },
    {
      id: "prj-vendor-compliance",
      name: "年度供应商合规复审",
      description: "合同条款对照与资质过期提醒",
    },
  ],
  tasks: [
    {
      id: "tsk-q3-reconcile",
      projectId: "prj-q3-ops",
      title: "第三季度分区域营收数据核对",
      status: "in_progress",
      statusSummary: "正在核对第三季度数据，已完成华东与华南大区凭证比对",
      progressPercent: 72,
      updatedAtLabel: "3 分钟前",
      helperNote: "后台核算流程持续同步财务归档表",
      steps: [
        {
          id: "st-1",
          title: "汇总三大区域结算流水",
          detail: "已归并 1,420 条结算记录，排除 6 笔作废单据",
          timestampLabel: "09:42",
          status: "done",
        },
        {
          id: "st-2",
          title: "比对跨期递延确认项",
          detail: "正在核对华北区 2 笔跨月交付合同的验收时间",
          timestampLabel: "10:04",
          status: "active",
        },
      ],
      artifacts: [
        {
          id: "art-q3-table",
          title: "Q3 区域营收核对明细表（阶段版）",
          kindLabel: "表格文档",
          updatedAtLabel: "10:03",
          sizeLabel: "216 KB",
          summary: "包含三大区域收入同比走势与待核销差异备注",
        },
      ],
    },
    {
      id: "tsk-board-brief",
      projectId: "prj-q3-ops",
      title: "季度经营复盘一页纸摘要",
      status: "waiting_review",
      statusSummary: "等待你确认草稿，已整合最新毛利波动与渠道反馈",
      progressPercent: 92,
      updatedAtLabel: "12 分钟前",
      steps: [
        {
          id: "st-3",
          title: "提炼关键指标结论",
          detail: "从营收、续费率与获客成本三个维度完成摘要整理",
          timestampLabel: "09:30",
          status: "done",
        },
        {
          id: "st-4",
          title: "提交管理层口径复核",
          detail: "等待确认最终对外口径后导出正式版",
          timestampLabel: "09:55",
          status: "waiting",
        },
      ],
      artifacts: [
        {
          id: "art-brief-draft",
          title: "Q3 经营复盘摘要草稿.md",
          kindLabel: "简报草稿",
          updatedAtLabel: "09:55",
          sizeLabel: "28 KB",
          summary: "含 4 项核心结论与下季度重点动作建议",
        },
        {
          id: "art-chart-pack",
          title: "分区域趋势图表包",
          kindLabel: "演示附件",
          updatedAtLabel: "09:52",
          sizeLabel: "1.4 MB",
        },
      ],
    },
    {
      id: "tsk-upgrade-guide",
      projectId: "prj-autumn-release",
      title: "秋季版本客户升级指南与 FAQ",
      status: "completed",
      statusSummary: "已整理完毕，附升级核对清单与常见疑问解答",
      progressPercent: 100,
      updatedAtLabel: "35 分钟前",
      steps: [
        {
          id: "st-5",
          title: "整理版本变更影响面",
          detail: "梳理 6 项客户可见改动并标注默认行为差异",
          timestampLabel: "09:05",
          status: "done",
        },
        {
          id: "st-6",
          title: "校对帮助中心链接与示例配置",
          detail: "全部示例代码块与跳转链接均已通过核验",
          timestampLabel: "09:32",
          status: "done",
        },
      ],
      artifacts: [
        {
          id: "art-upgrade-doc",
          title: "秋季版本客户升级指南（定稿）",
          kindLabel: "帮助文档",
          updatedAtLabel: "09:32",
          sizeLabel: "54 KB",
        },
      ],
    },
    {
      id: "tsk-vendor-cert",
      projectId: "prj-vendor-compliance",
      title: "核心云服务商年度资质复核",
      status: "blocked",
      statusSummary: "缺少最新安全认证附件，需要补充供应商回传文件后继续",
      progressPercent: 40,
      updatedAtLabel: "1 小时前",
      steps: [
        {
          id: "st-7",
          title: "检查在册供应商有效期",
          detail: "已完成 12 家供应商基础档案核验",
          timestampLabel: "08:50",
          status: "done",
        },
        {
          id: "st-8",
          title: "拉取年度安全合规证明",
          detail: "对方共享目录未包含 2026 年度续期证书扫描件",
          timestampLabel: "09:10",
          status: "failed",
        },
      ],
      artifacts: [
        {
          id: "art-missing-list",
          title: "待补交供应商资质清单",
          kindLabel: "核对清单",
          updatedAtLabel: "09:10",
          sizeLabel: "16 KB",
        },
      ],
    },
  ],
};

export interface RawCalmTaskFeed {
  pageName: string;
  buckets: { id: string; label: string }[];
  entries: {
    code: string;
    bucketId: string;
    subject: string;
    state: "in_progress" | "waiting_review" | "completed" | "blocked";
    phrase: string;
    ratio: number;
    docTitle?: string;
  }[];
}

export const RAW_CALM_TASK_FEED: RawCalmTaskFeed = {
  pageName: "客户成功日常事务",
  buckets: [{ id: "b-renewal", label: "重点客户续约" }],
  entries: [
    {
      code: "cs-1",
      bucketId: "b-renewal",
      subject: "整理华东大客户年度使用报告",
      state: "waiting_review",
      phrase: "等待你确认客户使用摘要草稿",
      ratio: 88,
      docTitle: "华东客户年度价值报告草稿",
    },
    {
      code: "cs-2",
      bucketId: "b-renewal",
      subject: "汇总下月到期合同续约提醒",
      state: "completed",
      phrase: "已完成 9 份续约提醒清单整理",
      ratio: 100,
      docTitle: "下月续约时间表",
    },
  ],
};
