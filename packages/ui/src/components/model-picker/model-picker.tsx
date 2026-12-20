"use client";

import { cn } from "@matt-ui/utils";
import { ChevronDown, Lightbulb } from "lucide-react";
import { type KeyboardEvent, type RefObject, useId, useMemo, useRef } from "react";
import { mergeModelPickerLabels } from "./model-picker.groups.js";
import { PickerPanel } from "./model-picker.panel.js";
import { ModelBadgeIcon } from "./model-picker.rows.js";
import { type ModelPickerController, useModelPickerController } from "./model-picker.state.js";
import type {
  ModelPickerLabels,
  ModelPickerProps,
  ModelPickerSide,
  ModelPickerSurface,
  PickerModel,
} from "./model-picker.types.js";
import { modelPickerMotion, modelPickerSurfaceStyles } from "./model-picker.variants.js";

interface PickerTriggerProps {
  triggerRef: RefObject<HTMLButtonElement | null>;
  panelId: string;
  errorId?: string;
  side: ModelPickerSide;
  surface: ModelPickerSurface;
  showThinking: boolean;
  showGroupInTrigger: boolean;
  labels: ModelPickerLabels;
  disabled?: boolean;
  required?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  controller: ModelPickerController;
}

function shouldOpenFromTriggerKey(key: string, open: boolean, side: ModelPickerSide): boolean {
  if (key === "ArrowDown") return true;
  if (side === "top" && key === "ArrowUp") return true;
  return !open && (key === "Enter" || key === " ");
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
    formatLatency: _fl,
    formatPrice: _fp,
    labels: _lb,
    disabled: _dis,
    required: _req,
    readOnly: _ro,
    error: _err,
    className: _cn,
    ref: _ref,
    ...rest
  } = props;
  return rest;
}

function TriggerNameDisplay({
  model,
  groupLabel,
  placeholder,
}: {
  model: PickerModel | undefined;
  groupLabel: string | undefined;
  placeholder: string;
}) {
  return (
    <span
      key={model ? model.id : "empty"}
      data-slot="model-picker-swap"
      className="inline-flex max-w-48 items-center gap-1 truncate"
    >
      {groupLabel && <span className="shrink-0 text-muted-foreground">{groupLabel} ·</span>}
      <span className="truncate">{model ? model.name : placeholder}</span>
    </span>
  );
}

function TriggerEndIcons({
  showThinking,
  thinking,
  open,
  thinkingClass,
}: {
  showThinking: boolean;
  thinking: boolean;
  open: boolean;
  thinkingClass: string;
}) {
  return (
    <>
      {showThinking && thinking && (
        <Lightbulb
          aria-hidden="true"
          data-slot="model-picker-thinking-indicator"
          className={cn("size-3.5 shrink-0", thinkingClass)}
        />
      )}
      <ChevronDown
        aria-hidden="true"
        className={cn(
          "size-3.5 shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-fast)",
          open && "rotate-180",
        )}
      />
    </>
  );
}

function PickerTrigger(props: PickerTriggerProps) {
  const { triggerRef, surface, labels, disabled, invalid, controller } = props;
  const styles = modelPickerSurfaceStyles[surface];
  const model = controller.selectedModel;
  const groupLabel = props.showGroupInTrigger ? controller.selectedGroup?.label : undefined;
  const ariaLabel = model
    ? labels.triggerLabel(model.name, groupLabel, controller.thinking)
    : labels.placeholder;

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled || !shouldOpenFromTriggerKey(event.key, controller.open, props.side)) return;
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
      aria-controls={props.panelId}
      aria-label={ariaLabel}
      aria-describedby={invalid ? props.errorId : undefined}
      data-slot="model-picker-trigger"
      data-invalid={invalid ? "true" : undefined}
      onClick={controller.toggleOpen}
      onKeyDown={onKeyDown}
      className={cn(
        styles.trigger,
        controller.open && styles.triggerOpen,
        invalid && "ring-1 ring-destructive",
      )}
    >
      {model && <ModelBadgeIcon model={model} className={styles.triggerIcon} />}
      <TriggerNameDisplay model={model} groupLabel={groupLabel} placeholder={labels.placeholder} />
      <TriggerEndIcons
        showThinking={props.showThinking}
        thinking={controller.thinking}
        open={controller.open}
        thinkingClass={styles.triggerThinking}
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

function ModelPickerPanelWrap(p: {
  props: ModelPickerProps;
  baseId: string;
  surface: ModelPickerSurface;
  labels: ModelPickerLabels;
  listboxRef: RefObject<HTMLDivElement | null>;
  controller: ModelPickerController;
}) {
  const { props, baseId, surface, labels, listboxRef, controller } = p;
  const hasError = Boolean(props.error);
  return (
    <>
      <PickerPanel
        baseId={baseId}
        panelId={`${baseId}-panel`}
        listboxRef={listboxRef}
        surface={surface}
        side={props.side ?? "bottom"}
        align={props.align ?? "start"}
        showAllGroup={props.showAllGroup ?? false}
        showThinking={props.showThinking ?? true}
        showWebSearch={props.showWebSearch ?? true}
        currencySymbol={props.currencySymbol ?? "$"}
        formatLatency={props.formatLatency}
        formatPrice={props.formatPrice}
        labels={labels}
        required={props.required}
        readOnly={props.readOnly}
        invalid={hasError}
        locked={Boolean(props.disabled || props.readOnly)}
        controller={controller}
      />
      {hasError && (
        <p
          id={`${baseId}-error`}
          role="alert"
          data-slot="model-picker-error"
          className="m-0 mt-1 text-xs text-destructive"
        >
          {props.error}
        </p>
      )}
      <output aria-live="polite" className="sr-only">
        {controller.announce}
      </output>
    </>
  );
}

export function ModelPicker(props: ModelPickerProps) {
  const surface = props.surface ?? "clean";
  const baseId = useId();
  const labels = useMemo(() => mergeModelPickerLabels(props.labels), [props.labels]);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const listboxRef = useRef<HTMLDivElement | null>(null);
  const controller = useModelPickerController(props, labels, { rootRef, triggerRef, listboxRef });

  return (
    <div
      ref={(node) => assignDivRef(node, rootRef, props.ref)}
      data-slot="model-picker"
      data-surface={surface}
      data-invalid={props.error ? "true" : undefined}
      data-required={props.required ? "true" : undefined}
      data-readonly={props.readOnly ? "true" : undefined}
      data-disabled={props.disabled ? "true" : undefined}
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
        errorId={`${baseId}-error`}
        side={props.side ?? "bottom"}
        surface={surface}
        showThinking={props.showThinking ?? true}
        showGroupInTrigger={props.showGroupInTrigger ?? false}
        labels={labels}
        disabled={props.disabled}
        invalid={Boolean(props.error)}
        controller={controller}
      />
      <ModelPickerPanelWrap
        props={props}
        baseId={baseId}
        surface={surface}
        labels={labels}
        listboxRef={listboxRef}
        controller={controller}
      />
    </div>
  );
}
