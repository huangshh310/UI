/**
 * CrmScreen 展示站示例共用数据。
 */
import type { CrmScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const CRM_SCREEN_SAMPLE_DATA: CrmScreenData = {
  title: "企业客户与商机台账",
  subtitle: "2026 Q3 重点行业管道阶段追踪与行内商机更新",
  stages: [
    { id: "discovery", label: "初步接洽", tone: "neutral" },
    { id: "proposal", label: "方案评审", tone: "primary" },
    { id: "negotiation", label: "商务谈判", tone: "warning" },
    { id: "closed-won", label: "已签约", tone: "success" },
  ],
  views: [
    { id: "all", label: "全部客户", closable: false },
    { id: "high-intent", label: "高意向", filter: { minProbability: 70 } },
    { id: "this-week", label: "本周跟进", filter: { followUpThisWeek: true } },
  ],
  companies: [
    {
      id: "crm-co-1",
      name: "星河精密制造",
      industry: "工业自动化",
      stageId: "negotiation",
      owner: "陈岚",
      amount: 680000,
      probability: 85,
      nextFollowUp: "2026-08-14",
      followUpThisWeek: true,
      contactName: "周明远",
      contactEmail: "zhou@xinghe.example",
      notes: "技术架构复核通过，等待采购部最终付款周期确认。",
    },
    {
      id: "crm-co-2",
      name: "清风冷链物流",
      industry: "智慧供应链",
      stageId: "proposal",
      owner: "林澈",
      amount: 340000,
      probability: 60,
      nextFollowUp: "2026-08-18",
      followUpThisWeek: true,
      contactName: "宋嘉宁",
      contactEmail: "song@qingfeng.example",
      notes: "周四进行多仓调度接口演示。",
    },
    {
      id: "crm-co-3",
      name: "辰光数字医疗",
      industry: "医疗信息化",
      stageId: "closed-won",
      owner: "陈岚",
      amount: 920000,
      probability: 100,
      nextFollowUp: "2026-08-11",
      followUpThisWeek: true,
      contactName: "顾行舟",
      contactEmail: "gu@chenguang.example",
      notes: "年度订阅合同已归档，交付团队下周进场。",
    },
    {
      id: "crm-co-4",
      name: "墨韵零售集团",
      industry: "新零售",
      stageId: "discovery",
      owner: "沈知行",
      amount: 210000,
      probability: 30,
      nextFollowUp: "2026-08-25",
      followUpThisWeek: false,
      contactName: "韩舒",
      contactEmail: "han@moyun.example",
      notes: "首轮需求访谈完成，待输出试点范围清单。",
    },
    {
      id: "crm-co-5",
      name: "远景储能科技",
      industry: "新能源",
      stageId: "negotiation",
      owner: "林澈",
      amount: 540000,
      probability: 75,
      nextFollowUp: "2026-08-15",
      followUpThisWeek: true,
      contactName: "赵承宇",
      contactEmail: "zhao@yuanjing.example",
      notes: "法务条款已对齐，预计本月底前完成盖章。",
    },
    {
      id: "crm-co-6",
      name: "岚云数据科技",
      industry: "数据分析",
      stageId: "proposal",
      owner: "陈岚",
      amount: 420000,
      probability: 70,
      nextFollowUp: "2026-08-19",
      followUpThisWeek: true,
      contactName: "陆鸣",
      contactEmail: "lu@lanyun.example",
      notes: "已完成多租户权限压测，等待架构委员会确认。",
    },
    {
      id: "crm-co-7",
      name: "明朗生物工程",
      industry: "生命科学",
      stageId: "closed-won",
      owner: "林澈",
      amount: 760000,
      probability: 100,
      nextFollowUp: "2026-08-12",
      followUpThisWeek: false,
      contactName: "许知微",
      contactEmail: "xu@minglang.example",
      notes: "三期扩容增购已完成签约并开具首笔账单。",
    },
    {
      id: "crm-co-8",
      name: "澄海港务运营",
      industry: "航运物流",
      stageId: "discovery",
      owner: "沈知行",
      amount: 310000,
      probability: 40,
      nextFollowUp: "2026-08-27",
      followUpThisWeek: false,
      contactName: "唐毅",
      contactEmail: "tang@chenghai.example",
      notes: "已安排下周港口调度中心现场调研。",
    },
  ],
};

export interface RawPipelineSnapshot {
  workspaceName: string;
  items: {
    code: string;
    org: string;
    sector: string;
    status: "lead" | "review" | "won";
    rep: string;
    arr: number;
    score: number;
  }[];
}

export const RAW_PIPELINE_SNAPSHOT: RawPipelineSnapshot = {
  workspaceName: "华东大客户季度管道",
  items: [
    {
      code: "DL-301",
      org: "岚云数据科技",
      sector: "数据分析",
      status: "review",
      rep: "陈岚",
      arr: 420000,
      score: 70,
    },
    {
      code: "DL-302",
      org: "明朗生物工程",
      sector: "生命科学",
      status: "won",
      rep: "林澈",
      arr: 760000,
      score: 100,
    },
    {
      code: "DL-303",
      org: "澄海港务运营",
      sector: "航运物流",
      status: "lead",
      rep: "沈知行",
      arr: 310000,
      score: 35,
    },
  ],
};
