/**
 * McpInstall 的配置代码面板与底部连接状态 / 主操作栏部件。
 */
import { cn } from "@matt-ui/utils";
import { Check, Copy, KeyRound, Loader2, Plug } from "lucide-react";
import type { CSSProperties } from "react";
import type { McpSetupSpec, McpToken } from "./mcp-install.model.js";
import type { McpClient, McpInstallLabels, McpStatus } from "./mcp-install.types.js";
import {
  miCodeHeader,
  miCodePre,
  miCodeShell,
  miCreateKeyBtn,
  miKeyCreated,
  miKeyPlaceholder,
  miPrimaryBtn,
  miUrlPill,
} from "./mcp-install.variants.js";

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

export function McpConfigPanel({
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

export function McpInstallFooter(p: FooterStatusProps & { copied: boolean; onCopy: () => void }) {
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
