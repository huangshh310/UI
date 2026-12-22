// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * McpInstall：面向 MCP 服务的多编辑器安装卡片，按客户端与传输/作用域实时生成配置与命令，
 * 支持现场创建 API Key 与复制后等待连接回执。
 */

import { cn } from "@/lib/utils";
import { Check, Copy, KeyRound, Loader2, Lock, Plug } from "lucide-react";
import {
  type CSSProperties,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const miCard =
  "w-full max-w-[460px] rounded-2xl border border-border/80 bg-card p-5 text-foreground shadow-sm";

export const miServerTile =
  "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-foreground text-background shadow-xs";

export const miClientTile =
  "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-foreground shadow-xs";

export const miConnectorIdle =
  "h-[1.5px] w-7 rounded-full bg-border transition-colors duration-(--ui-duration-slow)";

export const miConnectorConnected =
  "h-[1.5px] w-7 rounded-full bg-success transition-colors duration-(--ui-duration-slow)";

export const miTabList =
  "flex items-center gap-1 rounded-xl border border-border/70 bg-muted/65 p-1";

export const miTabActive =
  "inline-flex h-8 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg border border-border/70 bg-card px-3 text-xs font-medium text-foreground shadow-2xs transition-all duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const miTabIdle =
  "inline-flex h-8 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-card/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const miSegGroup =
  "inline-flex items-center gap-0.5 rounded-lg border border-border/70 bg-muted/65 p-0.5";

export const miSegActive =
  "inline-flex h-6 items-center rounded-md bg-card px-2.5 text-xs font-medium text-foreground shadow-2xs transition-colors focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const miSegIdle =
  "inline-flex h-6 items-center rounded-md px-2.5 text-xs text-muted-foreground transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const miCodeShell =
  "overflow-hidden rounded-xl border border-border/80 bg-muted/45 transition-[border-color,box-shadow] duration-(--ui-duration-normal)";

export const miCodeHeader =
  "border-b border-border/70 bg-muted/55 px-3.5 py-2 font-mono text-[11.5px] text-muted-foreground";

export const miCodePre =
  "m-0 overflow-x-auto px-3.5 py-3 font-mono text-[12px] leading-[1.7] text-foreground";

export const miUrlPill =
  "inline-block rounded-md bg-trail-soft px-1.5 py-0.5 font-mono text-[11.5px] font-medium text-trail-strong";

export const miKeyPlaceholder =
  "inline-block rounded-md border border-dashed border-border bg-card px-1.5 py-0.5 font-mono text-[11.5px] text-muted-foreground";

export const miKeyCreated =
  "inline-block rounded-md bg-warning-soft px-1.5 py-0.5 font-mono text-[11.5px] font-medium text-warning";

export const miPrimaryBtn =
  "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-foreground px-3.5 py-2 text-xs font-medium text-background transition-colors hover:bg-foreground/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const miCreateKeyBtn =
  "font-medium text-foreground underline underline-offset-3 transition-opacity hover:opacity-80 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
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
function McpInstallHeader({
  serverName,
  serverIcon,
  client,
  description,
  authLabel,
  status,
  labels,
}: {
  serverName: string;
  serverIcon: ReactNode;
  client: McpClient;
  description?: string;
  authLabel: string;
  status: McpStatus;
  labels: McpInstallLabels;
}) {
  return (
    <header className="flex flex-col items-center text-center">
      <div className="mb-3 flex items-center gap-2">
        <span aria-hidden="true" className={miServerTile}>
          {serverIcon}
        </span>
        <span
          aria-hidden="true"
          data-slot="mcp-install-connector"
          className={status === "connected" ? miConnectorConnected : miConnectorIdle}
        />
        <span aria-hidden="true" className={miClientTile}>
          {client.icon}
        </span>
      </div>
      <p className="m-0 text-[15px] font-semibold tracking-tight text-foreground">
        {labels.titleFor(serverName, client.label)}
      </p>
      <p className="mt-1 mb-0 flex flex-wrap items-center justify-center gap-1.5 text-xs text-muted-foreground">
        {description && <span>{description}</span>}
        {description && <span aria-hidden="true">·</span>}
        <span className="inline-flex items-center gap-1">
          <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>{authLabel}</span>
        </span>
      </p>
    </header>
  );
}

function resolveNextTabIndex(key: string, index: number, total: number): number {
  if (key === "ArrowRight") return (index + 1) % total;
  if (key === "ArrowLeft") return (index - 1 + total) % total;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return -1;
}

function McpClientTabItem({
  client,
  selected,
  panelId,
  onRef,
  onClick,
  onKeyDown,
}: {
  client: McpClient;
  selected: boolean;
  panelId: string;
  onRef: (el: HTMLButtonElement | null) => void;
  onClick: () => void;
  onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => void;
}) {
  return (
    <button
      ref={onRef}
      type="button"
      role="tab"
      aria-selected={selected}
      aria-controls={panelId}
      aria-label={client.label}
      tabIndex={selected ? 0 : -1}
      className={selected ? miTabActive : miTabIdle}
      onClick={onClick}
      onKeyDown={onKeyDown}
    >
      <span aria-hidden="true" className="inline-flex h-4 w-4 shrink-0 items-center justify-center">
        {client.icon}
      </span>
      {selected && <span className="truncate">{client.label}</span>}
    </button>
  );
}

function McpClientTabs({
  clients,
  activeId,
  panelId,
  ariaLabel,
  onSelect,
}: {
  clients: readonly McpClient[];
  activeId: McpClientId;
  panelId: string;
  ariaLabel: string;
  onSelect: (id: McpClientId) => void;
}) {
  const tabRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const onTabKey = (index: number, event: KeyboardEvent<HTMLButtonElement>) => {
    const next = resolveNextTabIndex(event.key, index, clients.length);
    if (next < 0) return;
    event.preventDefault();
    const target = clients[next];
    if (!target) return;
    onSelect(target.id);
    tabRefs.current.get(next)?.focus();
  };

  return (
    <div role="tablist" aria-label={ariaLabel} className={miTabList}>
      {clients.map((client, index) => (
        <McpClientTabItem
          key={client.id}
          client={client}
          selected={client.id === activeId}
          panelId={panelId}
          onRef={(el) => {
            if (el) tabRefs.current.set(index, el);
            else tabRefs.current.delete(index);
          }}
          onClick={() => onSelect(client.id)}
          onKeyDown={(e) => onTabKey(index, e)}
        />
      ))}
    </div>
  );
}

interface SegOption<T extends string> {
  value: T;
  label: string;
  disabled?: boolean;
}

function SegmentedRadios<T extends string>({
  ariaLabel,
  value,
  options,
  onChange,
}: {
  ariaLabel: string;
  value: T;
  options: readonly SegOption<T>[];
  onChange: (next: T) => void;
}) {
  const groupName = useId();
  return (
    <div role="radiogroup" aria-label={ariaLabel} className={miSegGroup}>
      {options.map((opt) => {
        const checked = opt.value === value;
        const labelClass = checked ? miSegActive : miSegIdle;
        return (
          <label
            key={opt.value}
            className={`${labelClass} ${opt.disabled ? "cursor-not-allowed opacity-45" : "cursor-pointer"} has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-1 has-[:focus-visible]:outline-ring`}
          >
            <input
              type="radio"
              name={groupName}
              value={opt.value}
              checked={checked}
              disabled={opt.disabled}
              className="sr-only"
              onChange={() => onChange(opt.value)}
            />
            <span>{opt.label}</span>
          </label>
        );
      })}
    </div>
  );
}

function McpOptionToggles({
  hasLocal,
  transport,
  scope,
  supportsProject,
  labels,
  onTransportChange,
  onScopeChange,
}: {
  hasLocal: boolean;
  transport: McpTransport;
  scope: McpScope;
  supportsProject: boolean;
  labels: McpInstallLabels;
  onTransportChange: (value: McpTransport) => void;
  onScopeChange: (value: McpScope) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      {hasLocal ? (
        <SegmentedRadios<McpTransport>
          ariaLabel={labels.transportAria}
          value={transport}
          options={[
            { value: "remote", label: labels.remoteLabel },
            { value: "local", label: labels.localLabel },
          ]}
          onChange={onTransportChange}
        />
      ) : (
        <span />
      )}
      <SegmentedRadios<McpScope>
        ariaLabel={labels.scopeAria}
        value={scope}
        options={[
          { value: "project", label: labels.projectLabel, disabled: !supportsProject },
          { value: "global", label: labels.globalLabel },
        ]}
        onChange={onScopeChange}
      />
    </div>
  );
}
function useMiControlled<T>(
  controlled: T | undefined,
  initial: T,
  onChange: ((next: T) => void) | undefined,
): [T, (next: T) => void] {
  const [inner, setInner] = useState<T>(initial);
  const value = controlled !== undefined ? controlled : inner;
  const set = (next: T) => {
    if (controlled === undefined) setInner(next);
    onChange?.(next);
  };
  return [value, set];
}

function useMiCopiedFlag() {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);
  const triggerCopied = () => {
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1800);
  };
  return { copied, triggerCopied };
}

function useMcpInstallState(
  props: McpInstallProps,
  clients: readonly McpClient[],
  hasLocal: boolean,
) {
  const [clientId, setClientId] = useMiControlled<McpClientId>(
    props.client,
    props.defaultClient ?? clients[0]?.id ?? "cursor",
    props.onClientChange,
  );
  const [rawTransport, setTransport] = useMiControlled<McpTransport>(
    props.transport,
    props.defaultTransport ?? "remote",
    props.onTransportChange,
  );
  const [rawScope, setScope] = useMiControlled<McpScope>(
    props.scope,
    props.defaultScope ?? "global",
    props.onScopeChange,
  );
  const [status, setStatus] = useMiControlled<McpStatus>(
    props.status,
    "idle",
    props.onStatusChange,
  );
  const [createdKey, setCreatedKey] = useState<string | undefined>(undefined);
  const [creatingKey, setCreatingKey] = useState(false);
  const { copied, triggerCopied } = useMiCopiedFlag();
  const supportsProject = mcpClientSupportsProjectScope(clientId);

  return {
    clientId,
    transport: hasLocal ? rawTransport : ("remote" as McpTransport),
    scope: supportsProject ? rawScope : ("global" as McpScope),
    supportsProject,
    status,
    createdKey,
    setCreatedKey,
    creatingKey,
    setCreatingKey,
    copied,
    setClientId,
    setTransport,
    setScope,
    setStatus,
    triggerCopied,
  };
}

function useMcpCardRuntime(
  src: McpInstallData,
  activeClient: McpClient,
  st: ReturnType<typeof useMcpInstallState>,
  props: McpInstallProps,
) {
  const labels = useMemo(
    () => ({ ...DEFAULT_MCP_INSTALL_LABELS, ...props.labels }),
    [props.labels],
  );
  const spec = useMemo(
    () =>
      buildMcpSetupSpec({
        clientId: activeClient.id,
        name: src.name,
        slug: src.slug,
        url: src.url,
        transport: st.transport,
        scope: st.scope,
        pkg: src.pkg,
        envVar: src.envVar,
        apiKey: src.apiKey ?? st.createdKey,
        labels,
      }),
    [activeClient.id, labels, src, st.createdKey, st.scope, st.transport],
  );

  const handleCreateKey = async () => {
    if (!props.onCreateKey || st.creatingKey) return;
    st.setCreatingKey(true);
    try {
      const next = await props.onCreateKey();
      if (next) st.setCreatedKey(next);
    } finally {
      st.setCreatingKey(false);
    }
  };

  const handleCopy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(spec.copyText).catch(() => undefined);
    }
    st.triggerCopied();
    if (st.status === "idle") st.setStatus("waiting");
    props.onCopy?.(activeClient.id, spec.copyText);
  };

  return { labels, spec, handleCreateKey, handleCopy };
}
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

type McpTokenKind = "plain" | "url" | "key-placeholder" | "key-created" | "cmd";

interface McpToken {
  kind: McpTokenKind;
  text: string;
}

type McpActionKind = "cursor" | "config" | "command" | "url";

interface McpSetupSpec {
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

function mcpClientSupportsProjectScope(clientId: McpClientId): boolean {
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

function buildMcpSetupSpec(input: BuildSpecInput): McpSetupSpec {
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
function renderToken(token: McpToken, idx: number) {
  if (token.kind === "url")
    return (
      <span key={idx} className={miUrlPill}>
        {token.text}
      </span>
    );
  if (token.kind === "key-placeholder") {
    return (
      <span key={idx} className={miKeyPlaceholder}>
        {token.text}
      </span>
    );
  }
  if (token.kind === "key-created") {
    return (
      <span key={idx} className={miKeyCreated}>
        {token.text}
      </span>
    );
  }
  if (token.kind === "cmd") {
    return (
      <span key={idx} className="font-semibold text-foreground">
        {token.text}
      </span>
    );
  }
  return <span key={idx}>{token.text}</span>;
}

function ClaudeSettingsBody({
  serverName,
  safeUrl,
  labels,
}: {
  serverName: string;
  safeUrl: string;
  labels: McpInstallLabels;
}) {
  return (
    <div className="flex flex-col gap-1.5 px-3.5 py-3 font-mono text-xs">
      <p className="m-0 font-medium text-foreground">{labels.claudeSettingsPath}</p>
      <p className="m-0 text-muted-foreground">{labels.claudeAddConnector}</p>
      <div className="mt-1.5 grid grid-cols-[56px_minmax(0,1fr)] items-center gap-y-1.5">
        <span className="text-muted-foreground">{labels.claudeNameField}</span>
        <span className="text-foreground">{serverName}</span>
        <span className="text-muted-foreground">{labels.claudeUrlField}</span>
        <span className={cn("w-fit max-w-full truncate", miUrlPill)}>{safeUrl}</span>
      </div>
    </div>
  );
}

function McpConfigPanel({
  id,
  serverName,
  client,
  spec,
  status,
  labels,
}: {
  id: string;
  serverName: string;
  client: McpClient;
  spec: McpSetupSpec;
  status: McpStatus;
  labels: McpInstallLabels;
}) {
  const glowTint = client.tint ?? "var(--ui-trail)";
  const glowStyle: CSSProperties | undefined =
    status === "waiting"
      ? { borderColor: glowTint, boxShadow: `0 0 0 1px ${glowTint}, 0 0 18px -6px ${glowTint}` }
      : undefined;

  return (
    <div
      id={id}
      role="tabpanel"
      aria-label={labels.setupPanelAria(client.label)}
      data-slot="mcp-install-panel"
      className={miCodeShell}
      style={glowStyle}
    >
      <div className={miCodeHeader}>{spec.header}</div>
      {spec.view === "claude-settings" ? (
        <ClaudeSettingsBody serverName={serverName} safeUrl={spec.safeUrl} labels={labels} />
      ) : (
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 横向可滚动代码块需要键盘聚焦
        <pre tabIndex={0} className={miCodePre}>
          <code>
            {spec.lines.map((line, lineIdx) => (
              <span key={lineIdx} className="block">
                {line.map((token, tokIdx) => renderToken(token, tokIdx))}
              </span>
            ))}
          </code>
        </pre>
      )}
    </div>
  );
}

function NeedsKeyStatus({
  hasCreateKey,
  creatingKey,
  labels,
  onCreateKey,
}: {
  hasCreateKey: boolean;
  creatingKey: boolean;
  labels: McpInstallLabels;
  onCreateKey: () => void;
}) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
      <KeyRound className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{labels.needsKeyPrefix}</span>
      {hasCreateKey && (
        <>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            disabled={creatingKey}
            className={miCreateKeyBtn}
            onClick={onCreateKey}
          >
            {creatingKey ? labels.creatingKeyAction : labels.createKeyAction}
          </button>
        </>
      )}
    </span>
  );
}

interface FooterStatusProps {
  status: McpStatus;
  spec: McpSetupSpec;
  client: McpClient;
  tools?: number;
  hasCreateKey: boolean;
  creatingKey: boolean;
  labels: McpInstallLabels;
  onCreateKey: () => void;
}

function McpFooterStatus(p: FooterStatusProps) {
  if (p.status === "connected") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-success">
        <span
          aria-hidden="true"
          className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-success text-white"
        >
          <Check className="h-2.5 w-2.5" />
        </span>
        <span>{p.labels.connectedStatus(p.client.label, p.tools)}</span>
      </span>
    );
  }
  if (p.status === "waiting") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
        <Loader2 className="h-3.5 w-3.5 shrink-0 motion-safe:animate-spin" aria-hidden="true" />
        <span>{p.labels.waitingStatus(p.client.label)}</span>
      </span>
    );
  }
  if (p.spec.needsKey) {
    return (
      <NeedsKeyStatus
        hasCreateKey={p.hasCreateKey}
        creatingKey={p.creatingKey}
        labels={p.labels}
        onCreateKey={p.onCreateKey}
      />
    );
  }
  const idleText =
    p.spec.actionKind === "cursor"
      ? p.labels.oneClickStatus
      : p.labels.worksWithStatus(p.client.label);
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
      <Plug className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{idleText}</span>
    </span>
  );
}

function resolveActionLabel(kind: McpSetupSpec["actionKind"], labels: McpInstallLabels): string {
  if (kind === "cursor") return labels.addToCursorAction;
  if (kind === "command") return labels.copyCommandAction;
  if (kind === "url") return labels.copyUrlAction;
  return labels.copyConfigAction;
}

function ActionButtonIcon({
  copied,
  actionKind,
  client,
}: {
  copied: boolean;
  actionKind: McpSetupSpec["actionKind"];
  client: McpClient;
}) {
  if (copied) return <Check className="h-3.5 w-3.5" aria-hidden="true" />;
  if (actionKind === "cursor") {
    return (
      <span aria-hidden="true" className="inline-flex h-3.5 w-3.5 items-center justify-center">
        {client.icon}
      </span>
    );
  }
  return <Copy className="h-3.5 w-3.5" aria-hidden="true" />;
}

function McpInstallFooter(p: FooterStatusProps & { copied: boolean; onCopy: () => void }) {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-3 pt-0.5">
      <div aria-live="polite" className="min-w-0">
        <McpFooterStatus {...p} />
      </div>
      <button type="button" className={miPrimaryBtn} onClick={p.onCopy}>
        <ActionButtonIcon copied={p.copied} actionKind={p.spec.actionKind} client={p.client} />
        <span>
          {p.copied ? p.labels.copiedAction : resolveActionLabel(p.spec.actionKind, p.labels)}
        </span>
      </button>
    </footer>
  );
}
const EMPTY_CLIENTS: readonly McpClient[] = [];
const EMPTY_DATA: McpInstallData = {
  name: "",
  slug: "",
  url: "",
  icon: null,
  clients: EMPTY_CLIENTS,
  auth: "OAuth",
};

function nativeMiArticleProps(props: McpInstallProps) {
  const {
    name: _name,
    slug: _slug,
    url: _url,
    icon: _icon,
    description: _description,
    clients: _clients,
    data: _data,
    tools: _tools,
    client: _client,
    defaultClient: _defaultClient,
    onClientChange: _onClientChange,
    status: _status,
    onStatusChange: _onStatusChange,
    auth: _auth,
    pkg: _pkg,
    envVar: _envVar,
    apiKey: _apiKey,
    transport: _transport,
    defaultTransport: _defaultTransport,
    onTransportChange: _onTransportChange,
    scope: _scope,
    defaultScope: _defaultScope,
    onScopeChange: _onScopeChange,
    onCopy: _onCopy,
    onCreateKey: _onCreateKey,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function resolveMcpSource(props: McpInstallProps): McpInstallData {
  const merged = props.data ? { ...EMPTY_DATA, ...props.data } : { ...EMPTY_DATA };
  const directKeys = [
    "name",
    "slug",
    "url",
    "icon",
    "description",
    "clients",
    "tools",
    "auth",
    "pkg",
    "envVar",
    "apiKey",
  ] as const;
  const result: Record<string, unknown> = { ...merged };
  for (const key of directKeys) {
    if (props[key] !== undefined) result[key] = props[key];
  }
  return result as unknown as McpInstallData;
}

function McpInstallTopSection({
  src,
  activeClient,
  st,
  panelId,
  labels,
}: {
  src: McpInstallData;
  activeClient: McpClient;
  st: ReturnType<typeof useMcpInstallState>;
  panelId: string;
  labels: ReturnType<typeof useMcpCardRuntime>["labels"];
}) {
  const authLabel = st.transport === "local" ? labels.authLocal : (src.auth ?? "OAuth");
  return (
    <>
      <McpInstallHeader
        serverName={src.name}
        serverIcon={src.icon}
        client={activeClient}
        description={src.description}
        authLabel={authLabel}
        status={st.status}
        labels={labels}
      />
      <McpClientTabs
        clients={src.clients}
        activeId={activeClient.id}
        panelId={panelId}
        ariaLabel={labels.clientsAria}
        onSelect={st.setClientId}
      />
      <McpOptionToggles
        hasLocal={Boolean(src.pkg)}
        transport={st.transport}
        scope={st.scope}
        supportsProject={st.supportsProject}
        labels={labels}
        onTransportChange={st.setTransport}
        onScopeChange={st.setScope}
      />
    </>
  );
}

function McpInstallCardBody({
  src,
  activeClient,
  st,
  props,
}: {
  src: McpInstallData;
  activeClient: McpClient;
  st: ReturnType<typeof useMcpInstallState>;
  props: McpInstallProps;
}) {
  const panelId = useId();
  const rt = useMcpCardRuntime(src, activeClient, st, props);

  return (
    <div className="flex flex-col gap-4">
      <McpInstallTopSection
        src={src}
        activeClient={activeClient}
        st={st}
        panelId={panelId}
        labels={rt.labels}
      />
      <McpConfigPanel
        id={panelId}
        serverName={src.name}
        client={activeClient}
        spec={rt.spec}
        status={st.status}
        labels={rt.labels}
      />
      <McpInstallFooter
        status={st.status}
        spec={rt.spec}
        client={activeClient}
        tools={src.tools}
        copied={st.copied}
        hasCreateKey={Boolean(props.onCreateKey)}
        creatingKey={st.creatingKey}
        labels={rt.labels}
        onCreateKey={() => void rt.handleCreateKey()}
        onCopy={rt.handleCopy}
      />
    </div>
  );
}

export function McpInstall(props: McpInstallProps) {
  const src = resolveMcpSource(props);
  const st = useMcpInstallState(props, src.clients, Boolean(src.pkg));
  const activeClient = src.clients.find((c) => c.id === st.clientId) ?? src.clients[0];
  if (!activeClient) return null;

  return (
    <article
      data-slot="mcp-install"
      data-status={st.status}
      data-client={activeClient.id}
      className={cn(miCard, props.className)}
      {...nativeMiArticleProps(props)}
    >
      <McpInstallCardBody src={src} activeClient={activeClient} st={st} props={props} />
    </article>
  );
}
