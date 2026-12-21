/**
 * McpInstall 的受控/非受控状态管理、复制提示计时与配置生成运行时 Hook。
 */
import { useEffect, useMemo, useRef, useState } from "react";
import {
  buildMcpSetupSpec,
  DEFAULT_MCP_INSTALL_LABELS,
  mcpClientSupportsProjectScope,
} from "./mcp-install.model.js";
import type {
  McpClient,
  McpClientId,
  McpInstallData,
  McpInstallProps,
  McpScope,
  McpStatus,
  McpTransport,
} from "./mcp-install.types.js";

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

export function useMcpInstallState(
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

export function useMcpCardRuntime(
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
