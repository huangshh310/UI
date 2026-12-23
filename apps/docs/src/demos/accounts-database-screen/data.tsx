import type { AccountsDatabaseScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export const ACCOUNTS_DATABASE_SHELL_DATA = APP_SHELL_SAMPLE_DATA;

export const ACCOUNTS_DATABASE_SAMPLE_DATA: AccountsDatabaseScreenData = {
  title: "目标企业追踪数据库",
  subtitle: "由研究型智能体持续采集公开招聘、架构演进与融资信号，实时评估客户匹配度。",
  agentStatusLabel: "研究智能体运行中",
  lastSyncedLabel: "上次同步：6 分钟前",
  accounts: [
    {
      id: "acc-polaris",
      name: "北极星云",
      domain: "polaris-cloud.example",
      websiteUrl: "https://polaris-cloud.example",
      monogram: "PX",
      industry: "云基础设施",
      stage: "C 轮",
      headquarters: "上海",
      summary: "面向中大型研发组织的分布式监控与云原生诊断平台，近期正推进多框架工作台统一改造。",
      latestSignal: {
        id: "sig-polaris-1",
        label: "扩招 18 名平台架构师",
        detail: "招聘描述明确提及统一设计系统、跨框架组件复用与低延迟数据看板建设。",
        detectedAt: "2 小时前",
        tone: "success",
        sourceUrl: "https://careers.polaris-cloud.example/platform",
      },
      signals: [
        {
          id: "sig-polaris-1",
          label: "扩招 18 名平台架构师",
          detail: "招聘描述明确提及统一设计系统、跨框架组件复用与低延迟数据看板建设。",
          detectedAt: "2 小时前",
          tone: "success",
          sourceUrl: "https://careers.polaris-cloud.example/platform",
        },
        {
          id: "sig-polaris-2",
          label: "发布 4.0 企业版控制台",
          detail: "官方技术博客披露计划在下季度替换遗留管理后台，预计覆盖 40+ 内部模块。",
          detectedAt: "3 天前",
          tone: "primary",
        },
      ],
      teamSize: 420,
      teamGrowthPercent: 28,
      fitScore: 94,
      fitFactors: [
        { id: "ff-1", label: "前端技术栈契合度", score: 96 },
        { id: "ff-2", label: "组织规模与预算匹配", score: 92 },
        { id: "ff-3", label: "近期采购与升级意愿", score: 94 },
      ],
      keyContact: "陈屿 · 基础设施副总裁",
      saved: true,
      updatedAt: "2026-12-22T09:10:00Z",
    },
    {
      id: "acc-starfleet",
      name: "星河数科",
      domain: "starfleet-data.example",
      websiteUrl: "https://starfleet-data.example",
      monogram: "XH",
      industry: "金融科技",
      stage: "B+ 轮",
      headquarters: "深圳",
      summary: "专注机构实时风控引擎与合规审计工作台，对无障碍合规与深浅双主题有硬性采购要求。",
      latestSignal: {
        id: "sig-starfleet-1",
        label: "启动合规工作台招标",
        detail: "公开采购公告要求交付符合无障碍标准的组件体系与暗色模式支持。",
        detectedAt: "5 小时前",
        tone: "primary",
      },
      teamSize: 285,
      teamGrowthPercent: 19,
      fitScore: 87,
      fitFactors: [
        { id: "ff-4", label: "无障碍与合规匹配", score: 95 },
        { id: "ff-5", label: "业务场景契合度", score: 84 },
        { id: "ff-6", label: "实施周期可行性", score: 82 },
      ],
      keyContact: "林致远 · 研发中心总监",
      updatedAt: "2026-12-22T06:40:00Z",
    },
    {
      id: "acc-minglan",
      name: "明澜制造",
      domain: "minglan-mfg.example",
      websiteUrl: "https://minglan-mfg.example",
      monogram: "ML",
      industry: "工业软件",
      stage: "已上市",
      headquarters: "苏州",
      summary: "智能工厂排产与产线质检可视化软件厂商，正在统一桌面与平板端操作界面。",
      latestSignal: {
        id: "sig-minglan-1",
        label: "新设 AI 交互创新部",
        detail: "季报披露设立 30 人智能体工作流研发小组，聚焦产线异常自动研判界面。",
        detectedAt: "1 天前",
        tone: "success",
      },
      teamSize: 780,
      teamGrowthPercent: 11,
      fitScore: 81,
      fitFactors: [
        { id: "ff-7", label: "跨端组件复用需求", score: 86 },
        { id: "ff-8", label: "组织预算充足度", score: 88 },
        { id: "ff-9", label: "技术迁移准备度", score: 69 },
      ],
      keyContact: "赵清川 · 数字化产品总经理",
      updatedAt: "2026-12-21T16:20:00Z",
    },
    {
      id: "acc-qinghe",
      name: "青禾生物",
      domain: "qinghe-bio.example",
      websiteUrl: "https://qinghe-bio.example",
      monogram: "QH",
      industry: "生命科学",
      stage: "B 轮",
      headquarters: "杭州",
      summary: "高通量分子筛选与实验数据检索平台，研发团队偏向 Python 与数据分析工具链。",
      latestSignal: {
        id: "sig-qinghe-1",
        label: "实验数据湖上线二期",
        detail: "公开分享提到计划在明年上半年重构实验样本检索与对比界面。",
        detectedAt: "2 天前",
        tone: "warning",
      },
      teamSize: 164,
      teamGrowthPercent: 6,
      fitScore: 68,
      fitFactors: [
        { id: "ff-10", label: "数据视图需求匹配", score: 78 },
        { id: "ff-11", label: "前端团队承接能力", score: 58 },
      ],
      keyContact: "温舒 · 信息工程负责人",
      updatedAt: "2026-12-20T11:30:00Z",
    },
    {
      id: "acc-cangqiong",
      name: "苍穹智算",
      domain: "cangqiong-ai.example",
      websiteUrl: "https://cangqiong-ai.example",
      monogram: "CQ",
      industry: "人工智能",
      stage: "A 轮",
      headquarters: "北京",
      summary: "面向垂类行业提供推理调度与算力监控控制台，处于快速扩张早期。",
      latestSignal: {
        id: "sig-cangqiong-1",
        label: "缩减外包转为自研前端",
        detail: "技术社区动态显示正在搭建内部 UI 基础设施与监控看板规范。",
        detectedAt: "4 天前",
        tone: "muted",
      },
      teamSize: 74,
      teamGrowthPercent: -3,
      fitScore: 49,
      keyContact: "沈牧 · 联合创始人",
      updatedAt: "2026-12-18T14:00:00Z",
    },
  ],
};

export interface RawProspectFeed {
  catalogTitle: string;
  monitorState: string;
  companies: {
    key: string;
    title: string;
    host: string;
    vertical: string;
    trigger: string;
    staff: number;
    deltaPct: number;
    score: number;
    owner?: string;
  }[];
}

export const RAW_PROSPECT_FEED: RawProspectFeed = {
  catalogTitle: "华东重点潜客雷达",
  monitorState: "每日自动巡检",
  companies: [
    {
      key: "east-1",
      title: "海岳能源科技",
      host: "haiyue-energy.example",
      vertical: "新能源调度",
      trigger: "中标省级微电网监测平台",
      staff: 310,
      deltaPct: 24,
      score: 90,
      owner: "郑澜 · 平台研发总监",
    },
    {
      key: "east-2",
      title: "云帆航运数字",
      host: "yunfan-marine.example",
      vertical: "智慧物流",
      trigger: "发布港口调度中台升级公告",
      staff: 195,
      deltaPct: 12,
      score: 76,
      owner: "孙默 · 产品架构负责人",
    },
  ],
};
