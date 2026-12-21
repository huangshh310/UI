/**
 * McpInstall 组件的公开类型定义。
 */
import type { ComponentProps, ReactNode } from "react";

/** 内置支持的编辑器客户端标识（亦允许自定义扩展） */
export type McpClientId = "cursor" | "claude-code" | "claude" | "windsurf" | "zed" | (string & {});

/** MCP 传输模式：远程 HTTP/SSE 或本地 npx stdio */
export type McpTransport = "remote" | "local";

/** 配置写入作用域：当前项目或全局用户级 */
export type McpScope = "project" | "global";

/** 客户端连接生命周期状态 */
export type McpStatus = "idle" | "waiting" | "connected";

/** 单个编辑器客户端描述 */
export interface McpClient {
  id: McpClientId;
  label: string;
  icon: ReactNode;
  /** 复制等待态时配置卡片边框的微光色调（CSS 颜色或 --ui-* Token） */
  tint?: string;
}

/** 统一 MCP 服务配置数据对象 */
export interface McpInstallData {
  name: string;
  slug: string;
  url: string;
  icon: ReactNode;
  description?: string;
  clients: readonly McpClient[];
  tools?: number;
  auth?: string;
  pkg?: string;
  envVar?: string;
  apiKey?: string;
}

/** 组件内部全部可见文案（支持国际化覆盖） */
export interface McpInstallLabels {
  titleFor: (serverName: string, clientLabel: string) => string;
  authLocal: string;
  clientsAria: string;
  transportAria: string;
  remoteLabel: string;
  localLabel: string;
  scopeAria: string;
  projectLabel: string;
  globalLabel: string;
  setupPanelAria: (clientLabel: string) => string;
  terminalHeader: string;
  claudeSettingsHeader: string;
  claudeSettingsPath: string;
  claudeAddConnector: string;
  claudeNameField: string;
  claudeUrlField: string;
  oneClickStatus: string;
  worksWithStatus: (clientLabel: string) => string;
  needsKeyPrefix: string;
  createKeyAction: string;
  creatingKeyAction: string;
  waitingStatus: (clientLabel: string) => string;
  connectedStatus: (clientLabel: string, tools?: number) => string;
  addToCursorAction: string;
  copyConfigAction: string;
  copyCommandAction: string;
  copyUrlAction: string;
  copiedAction: string;
}

export interface McpInstallProps extends Omit<ComponentProps<"article">, "title" | "onCopy"> {
  /** MCP 服务展示名称 */
  name?: string;
  /** 写入各编辑器配置中的服务键名 */
  slug?: string;
  /** 远程 MCP 服务 URL（仅允许 http: / https:） */
  url?: string;
  /** 服务图标（展示在深色方形徽章中） */
  icon?: ReactNode;
  /** 服务能力简述 */
  description?: string;
  /** 可选编辑器客户端列表 */
  clients?: readonly McpClient[];
  /** 统一数据对象传入方式 */
  data?: McpInstallData;
  /** 连接成功后展示的工具数量 */
  tools?: number;
  /** 受控当前选中的客户端 ID */
  client?: McpClientId;
  /** 非受控初始客户端 ID */
  defaultClient?: McpClientId;
  onClientChange?: (id: McpClientId) => void;
  /** 受控连接状态；未传时点击复制会自动进入 waiting 态 */
  status?: McpStatus;
  onStatusChange?: (status: McpStatus) => void;
  /** 远程认证方式文案，默认 "OAuth" */
  auth?: string;
  /** 本地 npx 运行包名；提供时展示“远程 / 本地”切换 */
  pkg?: string;
  /** 本地模式读取 API Key 的环境变量名 */
  envVar?: string;
  /** 外部注入的 API Key */
  apiKey?: string;
  /** 受控传输模式 */
  transport?: McpTransport;
  defaultTransport?: McpTransport;
  onTransportChange?: (transport: McpTransport) => void;
  /** 受控作用域 */
  scope?: McpScope;
  defaultScope?: McpScope;
  onScopeChange?: (scope: McpScope) => void;
  /** 点击复制或一键安装时触发 */
  onCopy?: (clientId: McpClientId, payload: string) => void;
  /** 点击“立即创建”生成 API Key 时触发；返回字符串后自动注入本地配置 */
  onCreateKey?: () => string | Promise<string>;
  labels?: Partial<McpInstallLabels>;
}
