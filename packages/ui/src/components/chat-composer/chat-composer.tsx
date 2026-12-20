"use client";

import { cn } from "@matt-ui/utils";
import { useId, useMemo } from "react";
import type { ComposerOptions } from "./chat-composer.choices.js";
import { ComposerFoot } from "./chat-composer.foot.js";
import { DEFAULT_CHAT_COMPOSER_LABELS } from "./chat-composer.model.js";
import { useComposerState } from "./chat-composer.state.js";
import type {
  ChatComposerApp,
  ChatComposerLabels,
  ChatComposerModel,
  ChatComposerProps,
  ChatComposerTool,
} from "./chat-composer.types.js";
import { chatCard, chatComposerVariants, chatMotion } from "./chat-composer.variants.js";
import { ComposerWrite } from "./chat-composer.write.js";

const EMPTY_MODELS: readonly ChatComposerModel[] = [];
const EMPTY_APPS: readonly ChatComposerApp[] = [];
const EMPTY_FOLDERS: readonly string[] = [];
const EMPTY_TOOLS: readonly ChatComposerTool[] = [];

const COMPOSER_ROOT_CLS =
  "bg-[color-mix(in_srgb,var(--ui-card,var(--card))_96%,var(--ui-foreground,var(--foreground)))] dark:bg-background";

function nativeComposerDivProps(props: ChatComposerProps) {
  const {
    className: _c,
    foot: _ft,
    value: _v,
    defaultValue: _dv,
    onValueChange: _ovc,
    placeholder: _ph,
    disabled: _dis,
    readOnly: _ro,
    required: _req,
    error: _err,
    models: _ms,
    model: _m,
    defaultModel: _dm,
    onModelChange: _omc,
    dictation: _dic,
    onSend: _os,
    tools: _ts,
    onAttach: _oa,
    approval: _ap,
    defaultApproval: _dap,
    onApprovalChange: _oac,
    onRequestApproval: _ora,
    approvalLoading: _al,
    onLearnMore: _olm,
    plan: _p,
    defaultPlan: _dp,
    onPlanChange: _opc,
    folders: _fs,
    folder: _f,
    defaultFolder: _df,
    onFolderChange: _ofc,
    apps: _as,
    connectedApps: _ca,
    defaultConnectedApps: _dca,
    onConnectedAppsChange: _ocac,
    tray: _tr,
    labels: _lb,
    ...rest
  } = props;
  return rest;
}

function toComposerOptions(props: ChatComposerProps, labels: ChatComposerLabels): ComposerOptions {
  return {
    ...props,
    models: props.models ?? EMPTY_MODELS,
    apps: props.apps ?? EMPTY_APPS,
    folders: props.folders ?? EMPTY_FOLDERS,
    tools: props.tools ?? EMPTY_TOOLS,
    tray: props.tray ?? true,
    labels,
  };
}

function composerDataAttrs(props: ChatComposerProps, recording: boolean) {
  return {
    "data-slot": "chat-composer",
    "data-recording": recording || undefined,
    "data-disabled": props.disabled || undefined,
    "data-readonly": props.readOnly || undefined,
    "data-invalid": props.error ? "" : undefined,
  };
}

export function ChatComposer(props: ChatComposerProps) {
  const errorId = useId();
  const labels = useMemo(
    () => ({ ...DEFAULT_CHAT_COMPOSER_LABELS, ...props.labels }),
    [props.labels],
  );
  const options = toComposerOptions(props, labels);
  const state = useComposerState(options);
  const showTray = options.tray && (options.apps.length > 0 || options.folders.length > 0);
  const liveText = state.recording ? labels.listening : state.notice;

  return (
    <div
      {...nativeComposerDivProps(props)}
      {...composerDataAttrs(props, state.recording)}
      className={cn(chatComposerVariants, chatCard, COMPOSER_ROOT_CLS, props.className)}
    >
      <style>{chatMotion}</style>
      <span aria-live="polite" className="sr-only">
        {liveText}
      </span>
      <ComposerWrite
        state={state}
        placeholder={props.placeholder ?? labels.placeholder}
        errorId={props.error ? errorId : undefined}
      />
      {props.error && (
        <p
          id={errorId}
          role="alert"
          data-slot="composer-error"
          className="m-0 px-3 pt-1.5 pb-1 text-xs text-destructive"
        >
          {props.error}
        </p>
      )}
      {showTray && <ComposerFoot state={state} />}
      {props.foot}
    </div>
  );
}
