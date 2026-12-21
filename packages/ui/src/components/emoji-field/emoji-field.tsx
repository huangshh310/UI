"use client";

/**
 * EmojiField：圆形可拖拽惯性球面表情与符号选择器，支持六边形鱼眼放大、搜索定位、方向键导航与飞入插入动效。
 */
import { cn } from "@matt-ui/utils";
import { useEmojiFieldController } from "./emoji-field.controller.js";
import { pickEfDivProps } from "./emoji-field.model.js";
import {
  EfCategoryTabs,
  EfComposerBar,
  EfFlightLayer,
  EfFooterMeta,
  EfSearchBar,
} from "./emoji-field.parts.js";
import type { EmojiFieldProps } from "./emoji-field.types.js";
import {
  EF_CANVAS_STAGE_CLASS,
  EF_CARD_SHELL_CLASS,
  EF_KEYFRAMES_CSS,
} from "./emoji-field.variants.js";

type EfController = ReturnType<typeof useEmojiFieldController>;

const EfHeaderArea = ({
  ctrl,
  showSearch,
  disabled,
}: {
  ctrl: EfController;
  showSearch: boolean;
  disabled: boolean;
}) => (
  <>
    {showSearch && (
      <EfSearchBar
        query={ctrl.query}
        matchCount={ctrl.matchCount}
        disabled={disabled}
        labels={ctrl.config.labels}
        onQueryChange={ctrl.handleQueryChange}
      />
    )}
    {ctrl.config.groups.length > 0 && (
      <EfCategoryTabs
        groups={ctrl.config.groups}
        activeGroupId={ctrl.activeGroupId}
        disabled={disabled}
        ariaLabel={ctrl.config.labels.groupsAriaLabel}
        onSelectGroup={ctrl.handleSelectGroup}
      />
    )}
  </>
);

const EfCanvasStage = ({
  ctrl,
  disabled,
  fieldHeight,
}: {
  ctrl: EfController;
  disabled: boolean;
  fieldHeight: number;
}) => {
  const { onCanvasNode } = ctrl.dom;
  const ariaLabel = ctrl.centered
    ? ctrl.config.labels.fieldAriaLabel(ctrl.centered.glyph.name, ctrl.centered.group.label)
    : ctrl.config.labels.empty;
  const cursor = disabled ? "not-allowed" : ctrl.physics.dragging ? "grabbing" : "grab";

  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <div
      role="application"
      tabIndex={disabled ? -1 : 0}
      aria-roledescription={ctrl.config.labels.fieldRoleDescription}
      aria-label={ariaLabel}
      style={{ height: `${fieldHeight}px` }}
      onKeyDown={ctrl.handleCanvasKeyDown}
      className={EF_CANVAS_STAGE_CLASS}
    >
      {ctrl.hasNodes ? (
        <canvas
          ref={onCanvasNode}
          data-slot="emoji-field-canvas"
          onPointerDown={ctrl.physics.onPointerDown}
          onPointerMove={ctrl.physics.onPointerMove}
          onPointerUp={ctrl.physics.onPointerUp}
          onPointerCancel={ctrl.physics.onPointerUp}
          onPointerLeave={ctrl.physics.onPointerLeave}
          style={{ cursor }}
          className="absolute inset-0 size-full touch-none"
        />
      ) : (
        <div className="flex size-full items-center justify-center text-sm text-muted-foreground">
          {ctrl.config.labels.empty}
        </div>
      )}
    </div>
  );
};

const EfBottomArea = ({
  ctrl,
  error,
  showComposer,
  disabled,
  readOnly,
}: {
  ctrl: EfController;
  error: EmojiFieldProps["error"];
  showComposer: boolean;
  disabled: boolean;
  readOnly: boolean;
}) => {
  const { onComposerNode, onComposerInteract } = ctrl.dom;
  return (
    <>
      <EfFooterMeta name={ctrl.centered?.glyph.name} groupLabel={ctrl.centered?.group.label} />
      {error && (
        <p role="alert" className="m-0 px-5 pb-2 text-center text-xs font-medium text-destructive">
          {error}
        </p>
      )}
      {showComposer && (
        <EfComposerBar
          draft={ctrl.draft}
          disabled={disabled}
          readOnly={readOnly}
          labels={ctrl.config.labels}
          onComposerNode={onComposerNode}
          onComposerInteract={onComposerInteract}
          onDraftChange={ctrl.setDraft}
          onSend={ctrl.handleSend}
        />
      )}
    </>
  );
};

export const EmojiField = (allProps: EmojiFieldProps) => {
  const ctrl = useEmojiFieldController(allProps);
  const { onRootNode } = ctrl.dom;
  const disabled = Boolean(allProps.disabled);
  const readOnly = Boolean(allProps.readOnly);

  return (
    <div
      ref={onRootNode}
      data-slot="emoji-field"
      data-disabled={disabled || undefined}
      data-readonly={readOnly || undefined}
      aria-disabled={disabled || undefined}
      className={cn(EF_CARD_SHELL_CLASS, allProps.className)}
      {...pickEfDivProps(allProps)}
    >
      <style>{EF_KEYFRAMES_CSS}</style>
      <EfHeaderArea ctrl={ctrl} showSearch={allProps.showSearch ?? true} disabled={disabled} />
      <EfCanvasStage ctrl={ctrl} disabled={disabled} fieldHeight={allProps.fieldHeight ?? 360} />
      <EfBottomArea
        ctrl={ctrl}
        error={allProps.error}
        showComposer={allProps.showComposer ?? true}
        disabled={disabled}
        readOnly={readOnly}
      />
      <EfFlightLayer flights={ctrl.flights} />
    </div>
  );
};
