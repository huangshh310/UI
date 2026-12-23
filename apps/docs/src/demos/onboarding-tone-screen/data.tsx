import type { OnboardingToneScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const ONBOARDING_TONE_SAMPLE_DATA: OnboardingToneScreenData = {
  title: "配置助手人设、语气与人工转接",
  subtitle: "定义助手名称、表达口吻与回复长度，并在右侧实时试聊确认面对真实问题时的回复效果。",
  stepNumber: 3,
  totalSteps: 4,
  steps: [
    { id: "sources", label: "知识来源", status: "completed" },
    { id: "brand", label: "品牌与简称", status: "completed" },
    { id: "tone", label: "人设与语气", status: "current" },
    { id: "ready", label: "上线就绪", status: "upcoming" },
  ],
  config: {
    assistantName: "星云产品顾问",
    tone: "professional",
    responseLength: "balanced",
    handoffTargetId: "cs-oncall",
  },
  handoffTargets: [
    {
      id: "cs-oncall",
      name: "客户成功值班组",
      description: "承接套餐升级、发票与账号权限类咨询",
      sla: "15 分钟响应",
      monogram: "CS",
    },
    {
      id: "se-architect",
      name: "解决方案架构组",
      description: "承接私有化部署、单点登录与 API 集成问题",
      sla: "30 分钟响应",
      monogram: "SE",
    },
    {
      id: "product-desk",
      name: "产品顾问专席",
      description: "承接路线图评估与定制能力需求调研",
      sla: "2 小时响应",
      monogram: "PD",
    },
  ],
  samplePrompts: [
    "企业版如何配置单点登录与审计日志？",
    "知识库文档更新后多久同步到对话？",
    "超出月度席位上限后如何平滑扩容？",
  ],
  previewReplies: {
    professional: {
      short: "企业版原生支持 SAML 2.0 单点登录与 180 天审计日志导出，可在安全设置页直接启用。",
      balanced:
        "企业版已内置单点登录与审计日志能力：1. 管理员进入「安全设置」上传 IdP 元数据即可启用 SAML 2.0；2. 所有登录与权限变更均实时记录，支持按时间范围导出审计明细。",
      detailed:
        "依据企业版安全规格，配置路径如下：\n1. 单点登录：前往「工作区设置 → 身份认证」，录入 IdP 证书与回调地址，先在测试账号组验证后再开启全员强制登录。\n2. 审计日志：默认保留 180 天操作轨迹，涵盖成员变更、知识源同步与凭证轮换，支持 CSV 导出与 Webhook 推送。\n3. 权限隔离：建议为安全审计员分配只读角色以满足合规要求。",
    },
    friendly: {
      short: "您好！企业版已经准备好单点登录和审计日志，打开安全设置就能快速开启。",
      balanced:
        "您好，很高兴帮您解答！企业版直接支持单点登录和审计日志：您只需在「安全设置」里填入身份提供商信息即可开启，所有关键操作都会自动记入日志方便随时核对。",
      detailed:
        "您好，非常欢迎了解企业版安全能力！您可以按这三步轻松完成配置：\n1. 先在「身份认证」页面接入现有的单点登录服务，可以先拿一两个测试账号试跑一下。\n2. 审计日志开通后就会自动记录成员登录、知识库更新和权限变动，随时可以按日期导出。\n3. 如果团队有额外的安全基线要求，我们也可以随时帮您连线架构顾问一起核对。",
    },
    concise: {
      short: "支持 SAML 2.0 与审计日志导出，路径：安全设置 → 身份认证 / 审计。",
      balanced:
        "操作步骤：1. 安全设置 → 身份认证，导入 SAML 2.0 元数据；2. 审计日志默认开启，支持按时间筛选并导出 CSV。",
      detailed:
        "关键要点：\n1. 认证协议：SAML 2.0 / OIDC，支持按域强制单点登录。\n2. 审计留存：默认 180 天，记录登录、成员权限与知识源变更。\n3. 导出方式：控制台手动导出或配置只读 Webhook 自动归档。",
    },
    consultative: {
      short: "建议先启用 SAML 2.0 并同步开启审计归档，既能统一身份管控，也便于后续合规复核。",
      balanced:
        "如果贵团队正准备在多部门推广，建议分两步落地：1. 先通过 SAML 2.0 接管现有企业目录，避免账号分散；2. 同步开启审计日志定期导出，方便安全团队抽检。您目前更优先推进身份接入还是日志对接？",
      detailed:
        "结合多团队上线的常见实践，推荐按治理优先级分阶段推进：\n1. 身份统一：在「安全设置」对接 SAML 2.0，并开启自动同步部门分组，减少手工维护成本。\n2. 可观测审计：启用 180 天审计留存，同时针对高危操作（删除工作区、导出数据）配置告警。\n3. 灰度切换：先在研发试点小组试运行 3 天再全员切换。如果您愿意告知现有身份目录类型，我可以给出更细化的清单。",
    },
  },
};

export interface RawToneSetupPayload {
  header: string;
  assistant: { title: string; style: "professional" | "friendly" | "concise" | "consultative" };
  escalation: { code: string; teamName: string; window: string }[];
  quickQuestions: string[];
}

export const RAW_TONE_SETUP_PAYLOAD: RawToneSetupPayload = {
  header: "运维助手口吻配置",
  assistant: { title: "Atlas 值班助理", style: "concise" },
  escalation: [
    { code: "sre-tier1", teamName: "SRE 一线值班组", window: "5 分钟响应" },
    { code: "sec-ops", teamName: "安全响应小组", window: "15 分钟响应" },
  ],
  quickQuestions: ["核心服务延迟升高如何快速定位？", "如何申请只读日志临时权限？"],
};
