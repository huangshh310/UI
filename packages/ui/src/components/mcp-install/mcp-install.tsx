"use client";

/**
 * McpInstall：面向 MCP 服务的多编辑器安装卡片，按客户端与传输/作用域实时生成配置与命令，
 * 支持现场创建 API Key 与复制后等待连接回执。
 */
import { cn } from "@matt-ui/utils";
import { useId } from "react";
import { McpClientTabs, McpInstallHeader, McpOptionToggles } from "./mcp-install.controls.js";
import { useMcpCardRuntime, useMcpInstallState } from "./mcp-install.hooks.js";
import { McpConfigPanel, McpInstallFooter } from "./mcp-install.parts.js";
import type { McpClient, McpInstallData, McpInstallProps } from "./mcp-install.types.js";
import { miCard } from "./mcp-install.variants.js";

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
