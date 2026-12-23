import type { IntegrationsScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export const INTEGRATIONS_SHELL_DATA = APP_SHELL_SAMPLE_DATA;

export const INTEGRATIONS_SAMPLE_DATA: IntegrationsScreenData = {
  title: "应用集成目录",
  subtitle: "按业务域连接团队协作、知识库、研发流水线、数据仓库与客户管理服务。",
  categories: [
    { id: "collab", label: "协作" },
    { id: "knowledge", label: "知识库" },
    { id: "dev", label: "开发" },
    { id: "data", label: "数据" },
    { id: "crm", label: "CRM" },
  ],
  integrations: [
    {
      id: "app-pulsechat",
      name: "PulseChat",
      monogram: "PC",
      tone: "primary",
      categoryId: "collab",
      categoryLabel: "协作",
      description: "实时推送审批提醒、任务变更通知，并支持频道内快捷回复。",
      status: "connected",
      accountHint: "已绑定频道组：#core-ops",
      docsUrl: "https://docs.nova.example/integrations/pulsechat",
    },
    {
      id: "app-docvault",
      name: "DocVault",
      monogram: "DV",
      tone: "info",
      categoryId: "knowledge",
      categoryLabel: "知识库",
      description: "双向同步团队文档空间，自动建立语义检索索引与版本快照。",
      status: "connected",
      accountHint: "最近同步：5 分钟前",
      docsUrl: "https://docs.nova.example/integrations/docvault",
    },
    {
      id: "app-codeforge",
      name: "CodeForge",
      monogram: "CF",
      tone: "signal",
      categoryId: "dev",
      categoryLabel: "开发",
      description: "接入代码仓库、合并请求差异评审与发布流水线运行日志。",
      status: "connected",
      accountHint: "已授权 6 个组织仓库",
      docsUrl: "https://docs.nova.example/integrations/codeforge",
    },
    {
      id: "app-datapulse",
      name: "DataPulse",
      monogram: "DP",
      tone: "success",
      categoryId: "data",
      categoryLabel: "数据",
      description: "只读接入指标数据集与定时 SQL 查询结果，用于报表与看板联动。",
      status: "attention",
      accountHint: "访问令牌将在 3 天后过期",
      docsUrl: "https://docs.nova.example/integrations/datapulse",
    },
    {
      id: "app-leadorbit",
      name: "LeadOrbit",
      monogram: "LO",
      tone: "warning",
      categoryId: "crm",
      categoryLabel: "CRM",
      description: "同步客户阶段推进、商机备注与续约预警至团队工作台。",
      status: "disconnected",
      docsUrl: "https://docs.nova.example/integrations/leadorbit",
    },
    {
      id: "app-syncboard",
      name: "SyncBoard",
      monogram: "SB",
      tone: "primary",
      categoryId: "collab",
      categoryLabel: "协作",
      description: "将线上白板流程图与评审批注直接嵌入项目文件夹。",
      status: "disconnected",
      docsUrl: "https://docs.nova.example/integrations/syncboard",
    },
    {
      id: "app-piperunner",
      name: "PipeRunner",
      monogram: "PR",
      tone: "info",
      categoryId: "dev",
      categoryLabel: "开发",
      description: "触发端到端构建任务并回传测试覆盖率与产物校验状态。",
      status: "disconnected",
      docsUrl: "https://docs.nova.example/integrations/piperunner",
    },
    {
      id: "app-ticketdesk",
      name: "TicketDesk",
      monogram: "TD",
      tone: "neutral",
      categoryId: "crm",
      categoryLabel: "CRM",
      description: "汇集客户支持工单优先级与 SLA 倒计时，便于研发协同定位。",
      status: "disconnected",
      docsUrl: "https://docs.nova.example/integrations/ticketdesk",
    },
  ],
};

export interface RawConnectorCatalog {
  pageTitle: string;
  plugins: {
    code: string;
    displayName: string;
    domainCode: string;
    domainTitle: string;
    summary: string;
    linked: boolean;
    manualUrl?: string;
  }[];
}

export const RAW_CONNECTOR_CATALOG: RawConnectorCatalog = {
  pageTitle: "Atlas 连接器中心",
  plugins: [
    {
      code: "conn-wiki",
      displayName: "WikiGraph",
      domainCode: "knowledge",
      domainTitle: "知识库",
      summary: "同步结构化术语表与架构决策记录。",
      linked: true,
      manualUrl: "https://docs.atlas.example/connectors/wikigraph",
    },
    {
      code: "conn-stream",
      displayName: "EventStream",
      domainCode: "data",
      domainTitle: "数据",
      summary: "订阅实时审计事件流并触发自动化检查。",
      linked: false,
      manualUrl: "https://docs.atlas.example/connectors/eventstream",
    },
  ],
};
