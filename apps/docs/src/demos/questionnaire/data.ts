import type { QuestionItem } from "@matt-ui/ui";

const parseNumber = (value: string | string[] | undefined) => {
  if (typeof value !== "string") return Number.NaN;
  return Number(value);
};

export const GUIDED_SETUP_QUESTIONS: QuestionItem[] = [
  {
    name: "scene",
    title: "这个工作区主要用来做什么？",
    description: "我们会按用途预置默认模板与集成。",
    type: "single",
    options: [
      { value: "product", label: "产品研发", hint: "需求、迭代与缺陷跟踪一体化" },
      { value: "design", label: "设计协作", hint: "评审、标注与版本沉淀" },
      { value: "ops", label: "运维值班", hint: "告警响应与变更审批流水线" },
    ],
  },
  {
    name: "size",
    title: "团队规模大约多少人？",
    type: "single",
    writeIn: true,
    options: [
      { value: "small", label: "10 人以内", hint: "推荐免费版" },
      { value: "medium", label: "10 - 50 人", hint: "推荐团队版" },
      { value: "large", label: "50 人以上", hint: "推荐企业版，含 SSO 与审计日志" },
    ],
  },
  {
    name: "workspace",
    title: "给工作区起个名字",
    description: "可随时在设置中修改，仅用于展示。",
    type: "text",
  },
  {
    name: "invite",
    title: "邀请第一批成员（邮箱，选填）",
    type: "text",
    optional: true,
  },
];

export const MULTI_SELECT_QUESTIONS: QuestionItem[] = [
  {
    name: "capabilities",
    title: "为你的项目启用哪些能力？",
    description: "可多选，之后可在项目设置中随时调整。",
    type: "multi",
    options: [
      { value: "ci", label: "持续集成", hint: "每次推送自动构建与测试" },
      { value: "deploy", label: "自动部署", hint: "主干合并后滚动发布到预发" },
      { value: "monitor", label: "监控告警", hint: "错误率与延迟异常电话通知" },
      { value: "review", label: "代码评审", hint: "合并前强制双人评审" },
      { value: "docs", label: "文档站点", hint: "自动生成 API 文档并托管" },
    ],
  },
  {
    name: "owner",
    title: "项目主要负责人",
    type: "text",
  },
];

export const BRANCHING_QUESTIONS: QuestionItem[] = [
  {
    name: "target",
    title: "这次发布部署到哪里？",
    type: "single",
    options: [
      { value: "cloud", label: "云上托管", hint: "由平台托管运行时与扩缩容" },
      { value: "selfhost", label: "自建机房", hint: "需要额外的网络与证书配置" },
    ],
  },
  {
    name: "region",
    title: "选择部署区域",
    type: "single",
    when: (answers) => answers.target === "cloud",
    options: [
      { value: "cn-east", label: "华东", hint: "延迟最低，适合国内用户" },
      { value: "cn-north", label: "华北", hint: "覆盖北方骨干网" },
      { value: "ap-sg", label: "新加坡", hint: "面向东南亚业务" },
    ],
  },
  {
    name: "gateway",
    title: "机房网关地址",
    description: "自建机房需要配置入口网关，形如 https://gw.example.com",
    type: "text",
    when: (answers) => answers.target === "selfhost",
  },
  {
    name: "domain",
    title: "绑定自定义域名（选填）",
    type: "text",
    optional: true,
  },
];

export const VALIDATION_QUESTIONS: QuestionItem[] = [
  {
    name: "warnAt",
    title: "错误率达到多少开始告警？（%）",
    type: "text",
    validate: (answer) => (Number.isNaN(parseNumber(answer)) ? "请输入数字百分比" : null),
  },
  {
    name: "criticalAt",
    title: "错误率达到多少升级为紧急告警？（%）",
    description: "紧急阈值必须高于普通告警阈值，提交时统一校验。",
    type: "text",
    validate: (answer, answers) => {
      if (Number.isNaN(parseNumber(answer))) return "请输入数字百分比";
      return parseNumber(answer) <= parseNumber(answers.warnAt)
        ? "紧急阈值必须高于普通告警阈值"
        : null;
    },
  },
  {
    name: "channel",
    title: "紧急告警通过哪个通道触达？",
    type: "single",
    options: [
      { value: "phone", label: "电话直呼", hint: "适合夜间值班场景" },
      { value: "im", label: "IM 群机器人", hint: "延迟低但可能被淹没" },
      { value: "email", label: "邮件", hint: "仅作兜底留档" },
    ],
  },
];
