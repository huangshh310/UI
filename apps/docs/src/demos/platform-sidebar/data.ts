import type { PlatformSidebarData } from "@matt-ui/motion";

export const PLATFORM_SIDEBAR_SAMPLE_DATA: PlatformSidebarData = {
  workspace: {
    name: "智算云平台",
    onSwitch: () => {},
  },
  modes: [
    { id: "home", label: "主页" },
    { id: "ask", label: "智能问答", agent: true },
  ],
  notifications: {
    unread: 3,
    onOpen: () => {},
  },
  nav: [
    { id: "models", label: "模型仓库", icon: "models", meta: 12 },
    { id: "knowledge", label: "知识库", icon: "knowledge", meta: 6 },
    { id: "deployments", label: "服务部署", icon: "deployments", badge: 1 },
    { id: "agents", label: "智能体", agent: true, meta: 4 },
    { id: "billing", label: "用量与账单", icon: "billing" },
  ],
  spaces: {
    label: "运行环境",
    onAdd: () => {},
    items: [
      {
        id: "env-prod",
        label: "生产环境",
        gradient: "ember",
        icon: "rocket",
        status: "live",
        meta: "v2.4",
      },
      {
        id: "env-stage",
        label: "预发环境",
        gradient: "apricot",
        icon: "flask",
        status: "deploying",
        meta: "部署中",
      },
      {
        id: "env-cloud",
        label: "专有云集群",
        gradient: "ocean",
        icon: "cloud",
      },
      {
        id: "env-sandbox",
        label: "沙箱测试",
        gradient: "iris",
        icon: "cube",
      },
    ],
  },
  usage: {
    label: "GPU 算力时",
    value: 0.62,
    detail: "12 月",
    onClick: () => {},
  },
  links: [
    { id: "docs", label: "开发文档", icon: "docs" },
    { id: "support", label: "技术支持", icon: "support" },
  ],
  user: {
    name: "陈牧野",
    detail: "平台管理员",
    onMenu: () => {},
  },
};

export const PLATFORM_SIDEBAR_HIGH_LOAD_DATA: PlatformSidebarData = {
  ...PLATFORM_SIDEBAR_SAMPLE_DATA,
  workspace: {
    name: "智算专有云",
    onSwitch: () => {},
  },
  spaces: {
    label: "运行环境",
    onAdd: () => {},
    items: [
      {
        id: "env-prod",
        label: "生产环境",
        gradient: "ember",
        icon: "rocket",
        status: "live",
        meta: "v2.5",
      },
      {
        id: "env-canary",
        label: "灰度节点",
        gradient: "apricot",
        icon: "flask",
        status: "failed",
        meta: "异常",
      },
      {
        id: "env-cloud",
        label: "多区集群",
        gradient: "lagoon",
        icon: "layers",
      },
    ],
  },
  usage: {
    label: "GPU 算力时",
    value: 0.94,
    detail: "12 月",
    onClick: () => {},
  },
};
