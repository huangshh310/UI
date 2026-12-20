"use client";

/**
 * AiArtifact：智能生成产物独立画布。源码由使用者提供（data，可经 adapter 转换），
 * 支持受控 / 非受控的版本与页签切换、语法高亮源码、实时交互预览与加载 / 空 / 错误状态。
 */
import { cn } from "@matt-ui/utils";
import { useEffect, useMemo, useRef, useState } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { ArtifactToolbar } from "./ai-artifact.parts.js";
import { ArtifactStage } from "./ai-artifact.stage.js";
import type { AiArtifactData, AiArtifactProps } from "./ai-artifact.types.js";
import { DEFAULT_AI_ARTIFACT_LABELS, artifactShellVariants } from "./ai-artifact.variants.js";

const useCopyFeedback = (code: string, onCopy?: (code: string) => void) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );
  const triggerCopy = () => {
    navigator.clipboard?.writeText(code).catch(() => {});
    onCopy?.(code);
    setCopied(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setCopied(false);
    }, 1500);
  };
  return { copied, triggerCopy };
};

/** 受控 / 非受控值：传入 value 时以外部为准，变更始终回调 onChange */
function useControllable<T>(value: T | undefined, initial: T, onChange?: (next: T) => void) {
  const [inner, setInner] = useState(initial);
  const set = (next: T) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return [value === undefined ? inner : value, set] as const;
}

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: AiArtifactProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    labels: _labels,
    title: _title,
    variant: _variant,
    previewSurface: _previewSurface,
    versions: _versions,
    version: _version,
    defaultVersion: _defaultVersion,
    onVersionChange: _onVersionChange,
    showLineNumbers: _showLineNumbers,
    preview: _preview,
    tab: _tab,
    defaultTab: _defaultTab,
    onTabChange: _onTabChange,
    onCopy: _onCopy,
    onDownload: _onDownload,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function resolveArtifactConfig<TSource>(props: AiArtifactProps<TSource>) {
  const variant = props.variant ?? "card";
  const previewSurface = props.previewSurface ?? "grid";
  return {
    variant,
    previewSurface,
    obsidian: previewSurface === "obsidian",
    showLineNumbers: props.showLineNumbers ?? true,
    initialTab: props.defaultTab ?? "preview",
    initialVersion: props.defaultVersion ?? props.versions?.at(-1) ?? "",
  };
}

function useArtifactState<TSource>(props: AiArtifactProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data?.code);
  const settled = status === "success" ? data : undefined;
  const labels = useMemo(
    () => ({ ...DEFAULT_AI_ARTIFACT_LABELS, ...props.labels }),
    [props.labels],
  );
  const config = resolveArtifactConfig(props);
  const code = settled?.code ?? "";
  const lines = useMemo(() => code.split("\n"), [code]);
  const [tab, setTab] = useControllable(props.tab, config.initialTab, props.onTabChange);
  const [activeVersion, setActiveVersion] = useControllable(
    props.version,
    config.initialVersion,
    props.onVersionChange,
  );
  const { copied, triggerCopy } = useCopyFeedback(code, props.onCopy);
  return {
    status,
    settled,
    labels,
    config,
    code,
    lines,
    tab,
    setTab,
    activeVersion,
    setActiveVersion,
    copied,
    triggerCopy,
  };
}

function ArtifactBody<TSource>({
  props,
  state,
}: {
  props: AiArtifactProps<TSource>;
  state: ReturnType<typeof useArtifactState<TSource>>;
}) {
  const { variant, previewSurface, showLineNumbers } = state.config;
  return (
    <DataState
      status={state.status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={state.labels}
      className="min-h-52"
    >
      <ArtifactStage
        variant={variant}
        tab={state.tab}
        preview={props.preview}
        previewSurface={previewSurface}
        lines={state.lines}
        showLineNumbers={showLineNumbers}
      />
    </DataState>
  );
}

export function AiArtifact<TSource = AiArtifactData>(props: AiArtifactProps<TSource>) {
  const s = useArtifactState(props);
  const { variant, obsidian } = s.config;

  return (
    <div
      data-slot="ai-artifact"
      data-variant={variant}
      data-status={s.status}
      aria-busy={s.status === "loading" || undefined}
      className={cn(artifactShellVariants({ obsidian }), props.className)}
      {...nativeDivProps(props)}
    >
      <ArtifactToolbar
        title={props.title}
        variant={variant}
        obsidian={obsidian}
        activeVersion={s.activeVersion}
        versions={props.versions}
        language={s.settled?.language ?? "tsx"}
        lineCount={s.settled ? s.lines.length : undefined}
        tab={s.tab}
        copied={s.copied}
        hasDownload={Boolean(props.onDownload)}
        labels={s.labels}
        onVersionChange={s.setActiveVersion}
        onTabChange={s.setTab}
        onCopyClick={s.triggerCopy}
        onDownloadClick={() => props.onDownload?.(s.code)}
      />
      <ArtifactBody props={props} state={s} />
    </div>
  );
}
