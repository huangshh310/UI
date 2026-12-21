/**
 * McpInstall 的多编辑器配置生成、URL 协议安全校验、密钥脱敏与默认中文文案。
 */
import type { McpClientId, McpInstallLabels, McpScope, McpTransport } from "./mcp-install.types.js";

export const DEFAULT_MCP_INSTALL_LABELS: McpInstallLabels = {
  titleFor: (serverName, clientLabel) => `将 ${serverName} 添加到 ${clientLabel}`,
  authLocal: "API Key",
  clientsAria: "选择客户端编辑器",
  transportAria: "运行方式",
  remoteLabel: "远程",
  localLabel: "本地",
  scopeAria: "生效范围",
  projectLabel: "当前项目",
  globalLabel: "全局生效",
  setupPanelAria: (clientLabel) => `${clientLabel} 安装配置`,
  terminalHeader: "终端命令",
  claudeSettingsHeader: "Claude · 设置",
  claudeSettingsPath: "设置 › 连接器",
  claudeAddConnector: "添加自定义连接器",
  claudeNameField: "名称",
  claudeUrlField: "URL",
  oneClickStatus: "一键安装",
  worksWithStatus: (clientLabel) => `适配 ${clientLabel}`,
  needsKeyPrefix: "需要 API Key",
  createKeyAction: "立即创建",
  creatingKeyAction: "创建中…",
  waitingStatus: (clientLabel) => `等待 ${clientLabel} 连接…`,
  connectedStatus: (clientLabel, tools) =>
    tools !== undefined ? `已连接到 ${clientLabel} · ${tools} 个工具` : `已连接到 ${clientLabel}`,
  addToCursorAction: "添加到 Cursor",
  copyConfigAction: "复制配置",
  copyCommandAction: "复制命令",
  copyUrlAction: "复制链接",
  copiedAction: "已复制",
};

export type McpTokenKind = "plain" | "url" | "key-placeholder" | "key-created" | "cmd";

export interface McpToken {
  kind: McpTokenKind;
  text: string;
}

export type McpActionKind = "cursor" | "config" | "command" | "url";

export interface McpSetupSpec {
  header: string;
  view: "code" | "claude-settings";
  lines: readonly (readonly McpToken[])[];
  copyText: string;
  actionKind: McpActionKind;
  needsKey: boolean;
  safeUrl: string;
}

/** 严格白名单校验远程地址协议，拦截 javascript: / vbscript: / data: */
export function sanitizeMcpUrl(raw: string): string {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.href;
    }
  } catch {
    return "";
  }
  return "";
}

export function maskMcpApiKey(key: string): string {
  if (key.length < 12) return key;
  return `${key.slice(0, 8)}••••${key.slice(-4)}`;
}

export function mcpClientSupportsProjectScope(clientId: McpClientId): boolean {
  return clientId !== "claude" && clientId !== "windsurf";
}

interface BuildSpecInput {
  clientId: McpClientId;
  name: string;
  slug: string;
  url: string;
  transport: McpTransport;
  scope: McpScope;
  pkg?: string;
  envVar?: string;
  apiKey?: string;
  labels: McpInstallLabels;
}

function resolveKeyToken(apiKey: string | undefined): McpToken {
  if (apiKey) return { kind: "key-created", text: maskMcpApiKey(apiKey) };
  return { kind: "key-placeholder", text: "YOUR_API_KEY" };
}

function buildJsonLines(
  rootKey: string,
  slug: string,
  entries: readonly (readonly McpToken[])[],
): readonly (readonly McpToken[])[] {
  return [
    [{ kind: "plain", text: "{" }],
    [{ kind: "plain", text: `  "${rootKey}": {` }],
    [{ kind: "plain", text: `    "${slug}": {` }],
    ...entries,
    [{ kind: "plain", text: "    }" }],
    [{ kind: "plain", text: "  }" }],
    [{ kind: "plain", text: "}" }],
  ];
}

function buildRemoteJsonSpec(
  header: string,
  rootKey: string,
  urlField: string,
  slug: string,
  safeUrl: string,
  actionKind: McpActionKind,
): McpSetupSpec {
  const lines = buildJsonLines(rootKey, slug, [
    [
      { kind: "plain", text: `      "${urlField}": "` },
      { kind: "url", text: safeUrl },
      { kind: "plain", text: '"' },
    ],
  ]);
  const copyText = JSON.stringify({ [rootKey]: { [slug]: { [urlField]: safeUrl } } }, null, 2);
  return { header, view: "code", lines, copyText, actionKind, needsKey: false, safeUrl };
}

function buildLocalJsonSpec(
  header: string,
  rootKey: string,
  input: BuildSpecInput,
  actionKind: McpActionKind,
): McpSetupSpec {
  const pkg = input.pkg ?? `@${input.slug}/mcp`;
  const envVar = input.envVar;
  const realKey = input.apiKey ?? "YOUR_API_KEY";
  const entries: (readonly McpToken[])[] = [
    [{ kind: "plain", text: '      "command": "npx",' }],
    [{ kind: "plain", text: `      "args": ["-y", "${pkg}"]${envVar ? "," : ""}` }],
  ];

  const serverObj: Record<string, unknown> = { command: "npx", args: ["-y", pkg] };
  if (envVar) {
    serverObj.env = { [envVar]: realKey };
    entries.push(
      [{ kind: "plain", text: '      "env": {' }],
      [
        { kind: "plain", text: `        "${envVar}": "` },
        resolveKeyToken(input.apiKey),
        { kind: "plain", text: '"' },
      ],
      [{ kind: "plain", text: "      }" }],
    );
  }

  return {
    header,
    view: "code",
    lines: buildJsonLines(rootKey, input.slug, entries),
    copyText: JSON.stringify({ [rootKey]: { [input.slug]: serverObj } }, null, 2),
    actionKind,
    needsKey: Boolean(envVar && !input.apiKey),
    safeUrl: sanitizeMcpUrl(input.url),
  };
}

function buildClaudeCodeSpec(input: BuildSpecInput, safeUrl: string): McpSetupSpec {
  const scopeFlag = input.scope === "project" ? "project" : "user";
  if (input.transport === "local") {
    const pkg = input.pkg ?? `@${input.slug}/mcp`;
    const envPart = input.envVar ? ` --env ${input.envVar}=${input.apiKey ?? "YOUR_API_KEY"}` : "";
    const copyText = `claude mcp add ${input.slug} --scope ${scopeFlag}${envPart} -- npx -y ${pkg}`;
    const line1: McpToken[] = [
      { kind: "plain", text: "$ " },
      { kind: "cmd", text: "claude" },
      { kind: "plain", text: ` mcp add ${input.slug} --scope ${scopeFlag} \\` },
    ];
    const line2: McpToken[] = input.envVar
      ? [
          { kind: "plain", text: `  --env ${input.envVar}=` },
          resolveKeyToken(input.apiKey),
          { kind: "plain", text: ` -- npx -y ${pkg}` },
        ]
      : [{ kind: "plain", text: `  -- npx -y ${pkg}` }];
    return {
      header: input.labels.terminalHeader,
      view: "code",
      lines: [line1, line2],
      copyText,
      actionKind: "command",
      needsKey: Boolean(input.envVar && !input.apiKey),
      safeUrl,
    };
  }

  const copyText = `claude mcp add --transport http --scope ${scopeFlag} ${input.slug} ${safeUrl}`;
  return {
    header: input.labels.terminalHeader,
    view: "code",
    lines: [
      [
        { kind: "plain", text: "$ " },
        { kind: "cmd", text: "claude" },
        { kind: "plain", text: ` mcp add --transport http --scope ${scopeFlag} ${input.slug} \\` },
      ],
      [
        { kind: "plain", text: "  " },
        { kind: "url", text: safeUrl },
      ],
    ],
    copyText,
    actionKind: "command",
    needsKey: false,
    safeUrl,
  };
}

function resolveJsonConfigMeta(clientId: McpClientId, scope: McpScope) {
  if (clientId === "cursor") {
    return {
      header: scope === "project" ? ".cursor/mcp.json" : "~/.cursor/mcp.json",
      rootKey: "mcpServers",
      urlField: "url",
    };
  }
  if (clientId === "windsurf") {
    return {
      header: "~/.codeium/windsurf/mcp_config.json",
      rootKey: "mcpServers",
      urlField: "serverUrl",
    };
  }
  if (clientId === "zed") {
    return {
      header: scope === "project" ? ".zed/settings.json" : "~/.config/zed/settings.json",
      rootKey: "context_servers",
      urlField: "url",
    };
  }
  if (clientId === "claude") {
    return {
      header: "~/Library/Application Support/Claude/claude_desktop_config.json",
      rootKey: "mcpServers",
      urlField: "url",
    };
  }
  return { header: "mcp.json", rootKey: "mcpServers", urlField: "url" };
}

export function buildMcpSetupSpec(input: BuildSpecInput): McpSetupSpec {
  const safeUrl = sanitizeMcpUrl(input.url);
  if (input.clientId === "claude-code") return buildClaudeCodeSpec(input, safeUrl);
  if (input.clientId === "claude" && input.transport === "remote") {
    return {
      header: input.labels.claudeSettingsHeader,
      view: "claude-settings",
      lines: [],
      copyText: safeUrl,
      actionKind: "url",
      needsKey: false,
      safeUrl,
    };
  }

  const meta = resolveJsonConfigMeta(input.clientId, input.scope);
  const canOneClick =
    input.clientId === "cursor" &&
    input.scope === "global" &&
    (input.transport === "remote" || !input.envVar || Boolean(input.apiKey));
  const actionKind: McpActionKind = canOneClick ? "cursor" : "config";

  if (input.transport === "local") {
    return buildLocalJsonSpec(meta.header, meta.rootKey, input, actionKind);
  }
  return buildRemoteJsonSpec(
    meta.header,
    meta.rootKey,
    meta.urlField,
    input.slug,
    safeUrl,
    actionKind,
  );
}
