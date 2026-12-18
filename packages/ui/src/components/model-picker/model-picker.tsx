"use client";

import { cn } from "@matt-ui/utils";
import { ChevronDown, Lightbulb } from "lucide-react";
import { type KeyboardEvent, type RefObject, useId, useRef } from "react";
import { PickerPanel } from "./model-picker.panel.js";
import { ModelBadgeIcon } from "./model-picker.rows.js";
import { type ModelPickerController, useModelPickerController } from "./model-picker.state.js";
import type {
  ModelPickerProps,
  ModelPickerSide,
  ModelPickerSurface,
  PickerModel,
} from "./model-picker.types.js";
import { modelPickerMotion, modelPickerSurfaceStyles } from "./model-picker.variants.js";

interface PickerTriggerProps {
  triggerRef: RefObject<HTMLButtonElement | null>;
  panelId: string;
  side: ModelPickerSide;
  surface: ModelPickerSurface;
  showThinking: boolean;
  showGroupInTrigger: boolean;
  disabled?: boolean;
  controller: ModelPickerController;
}

function shouldOpenFromTriggerKey(key: string, open: boolean, side: ModelPickerSide): boolean {
  if (key === "ArrowDown") return true;
  if (side === "top" && key === "ArrowUp") return true;
  return !open && (key === "Enter" || key === " ");
}

function buildTriggerLabel(
  name: string | undefined,
  groupLabel: string | undefined,
  thinking: boolean,
): string {
  if (!name) return "选择模型";
  const prefix = groupLabel ? `${groupLabel} · ${name}` : name;
  return thinking ? `当前模型：${prefix}，已开启深度思考` : `当前模型：${prefix}`;
}

function extractRootDivProps(props: ModelPickerProps) {
  const {
    models: _m,
    groups: _g,
    groupLayout: _gl,
    showAllGroup: _sag,
    activeGroup: _ag,
    defaultActiveGroup: _dag,
    onActiveGroupChange: _oagc,
    showGroupInTrigger: _sgit,
    value: _v,
    defaultValue: _dv,
    onChange: _oc,
    thinking: _t,
    defaultThinking: _dt,
    onThinkingChange: _otc,
    effort: _e,
    defaultEffort: _de,
    onEffortChange: _oec,
    webSearch: _ws,
    defaultWebSearch: _dws,
    onWebSearchChange: _owsc,
    open: _o,
    defaultOpen: _do,
    onOpenChange: _ooc,
    showThinking: _st,
    showWebSearch: _sws,
    surface: _sf,
    align: _al,
    side: _sd,
    currencySymbol: _cs,
    disabled: _dis,
    className: _cn,
    ref: _ref,
    ...rest
  } = props;
  return rest;
}

function TriggerNameDisplay({
  model,
  groupLabel,
}: {
  model: PickerModel | undefined;
  groupLabel: string | undefined;
}) {
  return (
    <span
      key={model ? model.id : "empty"}
      data-slot="model-picker-swap"
      className="inline-flex max-w-48 items-center gap-1 truncate"
    >
      {groupLabel && <span className="shrink-0 text-muted-foreground">{groupLabel} ·</span>}
      <span className="truncate">{model ? model.name : "选择模型"}</span>
    </span>
  );
}

function PickerTrigger(props: PickerTriggerProps) {
  const { triggerRef, panelId, side, surface, showThinking, showGroupInTrigger, disabled } = props;
  const { controller } = props;
  const styles = modelPickerSurfaceStyles[surface];
  const model = controller.selectedModel;
  const groupLabel = showGroupInTrigger ? controller.selectedGroup?.label : undefined;

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled || !shouldOpenFromTriggerKey(event.key, controller.open, side)) return;
    event.preventDefault();
    controller.openFromKeyboard();
  };

  return (
    <button
      ref={triggerRef}
      type="button"
      disabled={disabled}
      aria-haspopup="dialog"
      aria-expanded={controller.open}
      aria-controls={panelId}
      aria-label={buildTriggerLabel(model?.name, groupLabel, controller.thinking)}
      data-slot="model-picker-trigger"
      onClick={controller.toggleOpen}
      onKeyDown={onKeyDown}
      className={cn(styles.trigger, controller.open && styles.triggerOpen)}
    >
      {model && <ModelBadgeIcon model={model} className={styles.triggerIcon} />}
      <TriggerNameDisplay model={model} groupLabel={groupLabel} />
      {showThinking && controller.thinking && (
        <Lightbulb
          aria-hidden="true"
          data-slot="model-picker-thinking-indicator"
          className={cn("size-3.5 shrink-0", styles.triggerThinking)}
        />
      )}
      <ChevronDown
        aria-hidden="true"
        className={cn(
          "size-3.5 shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-fast)",
          controller.open && "rotate-180",
        )}
      />
    </button>
  );
}

function assignDivRef(
  node: HTMLDivElement | null,
  localRef: RefObject<HTMLDivElement | null>,
  externalRef: ModelPickerProps["ref"],
) {
  localRef.current = node;
  if (typeof externalRef === "function") externalRef(node);
  else if (externalRef) externalRef.current = node;
}

export function ModelPicker(props: ModelPickerProps) {
  const surface = props.surface ?? "clean";
  const side = props.side ?? "bottom";
  const showThinking = props.showThinking ?? true;
  const baseId = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const listboxRef = useRef<HTMLDivElement | null>(null);
  const controller = useModelPickerController(props, { rootRef, triggerRef, listboxRef });

  return (
    <div
      ref={(node) => assignDivRef(node, rootRef, props.ref)}
      data-slot="model-picker"
      data-surface={surface}
      className={cn(
        "relative inline-block font-sans text-foreground [&_*]:box-border",
        props.className,
      )}
      {...extractRootDivProps(props)}
    >
      <style>{modelPickerMotion}</style>
      <PickerTrigger
        triggerRef={triggerRef}
        panelId={`${baseId}-panel`}
        side={side}
        surface={surface}
        showThinking={showThinking}
        showGroupInTrigger={props.showGroupInTrigger ?? false}
        disabled={props.disabled}
        controller={controller}
      />
      <PickerPanel
        baseId={baseId}
        panelId={`${baseId}-panel`}
        listboxRef={listboxRef}
        surface={surface}
        side={side}
        align={props.align ?? "start"}
        showAllGroup={props.showAllGroup ?? false}
        showThinking={showThinking}
        showWebSearch={props.showWebSearch ?? true}
        currencySymbol={props.currencySymbol ?? "$"}
        controller={controller}
      />
      <output aria-live="polite" className="sr-only">
        {controller.announce}
      </output>
    </div>
  );
}
