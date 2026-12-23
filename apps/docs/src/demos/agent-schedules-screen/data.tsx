import type { AgentSchedulesScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const AGENT_SCHEDULES_SAMPLE_DATA: AgentSchedulesScreenData = {
  title: "定时周期智能体调度台",
  subtitle: "在一体化小时时间轴上跟踪当前执行进度，按周期管理自动化任务的启停与即时触发。",
  workspaceName: "nova-scheduler",
  timeline: {
    windowLabel: "今天 09:00 – 19:00",
    currentTimeLabel: "14:20",
    currentPositionPercent: 54,
    hours: ["09:00", "11:00", "13:00", "15:00", "17:00", "19:00"],
    runs: [
      {
        id: "run-0900",
        scheduleId: "sch-morning-brief",
        scheduleName: "工作日晨间值班简报",
        timeLabel: "09:00",
        positionPercent: 4,
        status: "completed",
      },
      {
        id: "run-1100",
        scheduleId: "sch-ledger-check",
        scheduleName: "核心账务对账巡检",
        timeLabel: "11:00",
        positionPercent: 22,
        status: "completed",
      },
      {
        id: "run-1300",
        scheduleId: "sch-sla-audit",
        scheduleName: "高优工单 SLA 逾期扫描",
        timeLabel: "13:00",
        positionPercent: 40,
        status: "failed",
      },
      {
        id: "run-1420",
        scheduleId: "sch-gateway-latency",
        scheduleName: "网关延迟异常汇总",
        timeLabel: "14:20",
        positionPercent: 54,
        status: "running",
        progressPercent: 68,
      },
      {
        id: "run-1600",
        scheduleId: "sch-ledger-check",
        scheduleName: "核心账务对账巡检",
        timeLabel: "16:00",
        positionPercent: 72,
        status: "upcoming",
      },
      {
        id: "run-1830",
        scheduleId: "sch-capacity-digest",
        scheduleName: "晚间容量水位预测",
        timeLabel: "18:30",
        positionPercent: 93,
        status: "upcoming",
      },
    ],
  },
  schedules: [
    {
      id: "sch-gateway-latency",
      name: "网关延迟异常汇总",
      description: "聚合近 30 分钟核心入口 P99 抖动样本，并定位高耗时下游节点。",
      agentName: "可观测分析智能体",
      cadenceLabel: "每 30 分钟",
      nextRunCountdown: "10 分钟后",
      lastRunAt: "14:20",
      lastStatus: "running",
      runningProgressPercent: 68,
      enabled: true,
    },
    {
      id: "sch-ledger-check",
      name: "核心账务对账巡检",
      description: "自动核对清结算主备账本差额，超出阈值时生成核查工单。",
      agentName: "清结算巡检智能体",
      cadenceLabel: "每小时",
      nextRunCountdown: "40 分钟后",
      lastRunAt: "13:00",
      lastStatus: "succeeded",
      enabled: true,
    },
    {
      id: "sch-morning-brief",
      name: "工作日晨间值班简报",
      description: "整理过去 24 小时告警趋势、发布变更与遗留待办并推送至协作群。",
      agentName: "值班摘要智能体",
      cadenceLabel: "工作日 09:00",
      nextRunCountdown: "明天 09:00",
      lastRunAt: "今天 09:00",
      lastStatus: "succeeded",
      enabled: true,
    },
    {
      id: "sch-sla-audit",
      name: "高优工单 SLA 逾期扫描",
      description: "检查距离响应截止不足 15 分钟的 P1 工单并提醒对应责任小组。",
      agentName: "客服编排智能体",
      cadenceLabel: "每小时",
      nextRunCountdown: "40 分钟后",
      lastRunAt: "今天 13:00",
      lastStatus: "failed",
      enabled: true,
    },
    {
      id: "sch-capacity-digest",
      name: "晚间容量水位预测",
      description: "基于近 7 日峰值流量拟合次日扩缩容建议，仅在压测周开启。",
      agentName: "容量规划智能体",
      cadenceLabel: "每日 18:30",
      nextRunCountdown: "4 小时 10 分钟后",
      lastRunAt: "昨天 18:30",
      lastStatus: "succeeded",
      enabled: false,
    },
  ],
};

export interface RawCronRegistryPayload {
  name: string;
  clock: string;
  items: {
    uid: string;
    label: string;
    rhythm: string;
    eta: string;
    runner: string;
    active: boolean;
    state: "succeeded" | "running" | "failed" | "idle";
    progress?: number;
  }[];
}

export const RAW_CRON_REGISTRY_PAYLOAD: RawCronRegistryPayload = {
  name: "研发交付自动化 · 周期排程",
  clock: "15:10",
  items: [
    {
      uid: "job-sec-scan",
      label: "依赖许可证与漏洞定时扫描",
      rhythm: "每小时",
      eta: "50 分钟后",
      runner: "安全合规智能体",
      active: true,
      state: "running",
      progress: 54,
    },
    {
      uid: "job-doc-sync",
      label: "接口变更文档夜间同步",
      rhythm: "每日 02:30",
      eta: "11 小时后",
      runner: "文档同步智能体",
      active: true,
      state: "succeeded",
    },
  ],
};
