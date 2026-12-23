import type { AgentWorkloadScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const AGENT_WORKLOAD_SAMPLE_DATA: AgentWorkloadScreenData = {
  title: "多智能体逐小时负载热力监测",
  subtitle: "逐小时监控各智能体的运行配额占用率、队列等待时长与实时并发调度上限。",
  hours: ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00"],
  currentHour: "16:00",
  summary: {
    busiestHour: "14:00",
    busiestUtilizationPercent: 94,
    maxWaitSeconds: 48,
    liveUtilizationPercent: 72,
    activeWorkers: 23,
    totalCapacity: 32,
  },
  agents: [
    {
      id: "agent-triage",
      name: "Vega 告警分诊体",
      role: "告警路由与降噪",
      model: "Nova-Mini",
      status: "active",
      currentConcurrency: 7,
      quotaLimit: 10,
      minLimit: 2,
      maxLimit: 20,
      slots: [
        { hour: "09:00", utilizationPercent: 32, runsCount: 48, queuedCount: 0, avgWaitSeconds: 2 },
        { hour: "10:00", utilizationPercent: 56, runsCount: 82, queuedCount: 1, avgWaitSeconds: 5 },
        {
          hour: "11:00",
          utilizationPercent: 74,
          runsCount: 112,
          queuedCount: 3,
          avgWaitSeconds: 11,
        },
        { hour: "12:00", utilizationPercent: 48, runsCount: 64, queuedCount: 0, avgWaitSeconds: 3 },
        { hour: "13:00", utilizationPercent: 68, runsCount: 98, queuedCount: 2, avgWaitSeconds: 9 },
        {
          hour: "14:00",
          utilizationPercent: 94,
          runsCount: 146,
          queuedCount: 12,
          avgWaitSeconds: 48,
          note: "华东网关突发抖动引发告警潮，触发自动背压队列",
        },
        {
          hour: "15:00",
          utilizationPercent: 81,
          runsCount: 124,
          queuedCount: 5,
          avgWaitSeconds: 16,
        },
        {
          hour: "16:00",
          utilizationPercent: 70,
          runsCount: 68,
          queuedCount: 2,
          avgWaitSeconds: 8,
          note: "当前小时窗口持续填充中，负载逐步回落",
        },
      ],
    },
    {
      id: "agent-rca",
      name: "Atlas 根因诊断体",
      role: "日志与链路排查",
      model: "Atlas-Reason",
      status: "throttled",
      currentConcurrency: 9,
      quotaLimit: 10,
      minLimit: 2,
      maxLimit: 16,
      slots: [
        { hour: "09:00", utilizationPercent: 18, runsCount: 12, queuedCount: 0, avgWaitSeconds: 1 },
        { hour: "10:00", utilizationPercent: 42, runsCount: 28, queuedCount: 0, avgWaitSeconds: 4 },
        {
          hour: "11:00",
          utilizationPercent: 65,
          runsCount: 44,
          queuedCount: 2,
          avgWaitSeconds: 10,
        },
        { hour: "12:00", utilizationPercent: 30, runsCount: 20, queuedCount: 0, avgWaitSeconds: 2 },
        {
          hour: "13:00",
          utilizationPercent: 72,
          runsCount: 52,
          queuedCount: 3,
          avgWaitSeconds: 15,
        },
        {
          hour: "14:00",
          utilizationPercent: 92,
          runsCount: 68,
          queuedCount: 8,
          avgWaitSeconds: 39,
        },
        {
          hour: "15:00",
          utilizationPercent: 86,
          runsCount: 61,
          queuedCount: 5,
          avgWaitSeconds: 24,
        },
        {
          hour: "16:00",
          utilizationPercent: 90,
          runsCount: 42,
          queuedCount: 6,
          avgWaitSeconds: 27,
          note: "正在并发执行多路根因验证，建议临时扩容并发上限",
        },
      ],
    },
    {
      id: "agent-patch",
      name: "Orbit 变更验证体",
      role: "回归测试与发布",
      model: "Nova-4",
      status: "active",
      currentConcurrency: 5,
      quotaLimit: 8,
      minLimit: 1,
      maxLimit: 14,
      slots: [
        { hour: "09:00", utilizationPercent: 0, runsCount: 0, queuedCount: 0, avgWaitSeconds: 0 },
        { hour: "10:00", utilizationPercent: 38, runsCount: 18, queuedCount: 0, avgWaitSeconds: 3 },
        { hour: "11:00", utilizationPercent: 52, runsCount: 26, queuedCount: 1, avgWaitSeconds: 6 },
        { hour: "12:00", utilizationPercent: 25, runsCount: 11, queuedCount: 0, avgWaitSeconds: 2 },
        { hour: "13:00", utilizationPercent: 60, runsCount: 31, queuedCount: 1, avgWaitSeconds: 7 },
        {
          hour: "14:00",
          utilizationPercent: 78,
          runsCount: 43,
          queuedCount: 3,
          avgWaitSeconds: 18,
        },
        { hour: "15:00", utilizationPercent: 64, runsCount: 35, queuedCount: 1, avgWaitSeconds: 9 },
        { hour: "16:00", utilizationPercent: 62, runsCount: 24, queuedCount: 1, avgWaitSeconds: 7 },
      ],
    },
    {
      id: "agent-digest",
      name: "Pulse 巡检周报体",
      role: "指标汇总与归档",
      model: "Pulse-Embed",
      status: "active",
      currentConcurrency: 2,
      quotaLimit: 4,
      minLimit: 1,
      maxLimit: 8,
      slots: [
        { hour: "09:00", utilizationPercent: 25, runsCount: 9, queuedCount: 0, avgWaitSeconds: 1 },
        { hour: "10:00", utilizationPercent: 25, runsCount: 10, queuedCount: 0, avgWaitSeconds: 1 },
        { hour: "11:00", utilizationPercent: 50, runsCount: 16, queuedCount: 0, avgWaitSeconds: 2 },
        { hour: "12:00", utilizationPercent: 0, runsCount: 0, queuedCount: 0, avgWaitSeconds: 0 },
        { hour: "13:00", utilizationPercent: 25, runsCount: 8, queuedCount: 0, avgWaitSeconds: 1 },
        { hour: "14:00", utilizationPercent: 50, runsCount: 18, queuedCount: 0, avgWaitSeconds: 3 },
        { hour: "15:00", utilizationPercent: 35, runsCount: 12, queuedCount: 0, avgWaitSeconds: 2 },
        { hour: "16:00", utilizationPercent: 50, runsCount: 11, queuedCount: 0, avgWaitSeconds: 2 },
      ],
    },
  ],
};

export interface RawClusterWorkloadPayload {
  clusterName: string;
  activeWindow: string;
  peakWindow: string;
  worstQueueSec: number;
  utilization: number;
  timeline: string[];
  pools: {
    id: string;
    label: string;
    duty: string;
    busy: number;
    limit: number;
    cells: { hour: string; ratio: number; jobs: number }[];
  }[];
}

export const RAW_CLUSTER_WORKLOAD_PAYLOAD: RawClusterWorkloadPayload = {
  clusterName: "华南推理池 · 逐小时调度负载",
  activeWindow: "14:00",
  peakWindow: "13:00",
  worstQueueSec: 22,
  utilization: 65,
  timeline: ["11:00", "12:00", "13:00", "14:00"],
  pools: [
    {
      id: "pool-route",
      label: "Vega 路由调度体",
      duty: "在线请求路由",
      busy: 5,
      limit: 8,
      cells: [
        { hour: "11:00", ratio: 40, jobs: 44 },
        { hour: "12:00", ratio: 58, jobs: 62 },
        { hour: "13:00", ratio: 86, jobs: 96 },
        { hour: "14:00", ratio: 63, jobs: 54 },
      ],
    },
    {
      id: "pool-verify",
      label: "Orbit 安全复核体",
      duty: "策略合规校验",
      busy: 4,
      limit: 6,
      cells: [
        { hour: "11:00", ratio: 22, jobs: 15 },
        { hour: "12:00", ratio: 45, jobs: 31 },
        { hour: "13:00", ratio: 74, jobs: 48 },
        { hour: "14:00", ratio: 67, jobs: 39 },
      ],
    },
  ],
};
