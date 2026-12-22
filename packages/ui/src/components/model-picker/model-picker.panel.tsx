"use client";

import { cn } from "@matt-ui/utils";
import { type CSSProperties, type RefObject, useRef } from "react";
import { PickerSettingsSection } from "./model-picker.controls.js";
import { useViewportClampShift } from "./model-picker.effects.js";
import type { PickerModelSection } from "./model-picker.groups.js";
import { ModelOptionRow, PickerFooter } from "./model-picker.rows.js";
import type { ModelPickerController } from "./model-picker.state.js";
import { PickerGroupTabs } from "./model-picker.tabs.js";
import type {
  ModelPickerAlign,
  ModelPickerEffort,
  ModelPickerLabels,
  ModelPickerSide,
  ModelPickerSurface,
  PickerGroup,
} from "./model-picker.types.js";
import { modelPickerSurfaceStyles } from "./model-picker.variants.js";

interface PickerListSectionProps {
  baseId: string;
  listboxRef: RefObject<HTMLDivElement | null>;
  surface: ModelPickerSurface;
  labels: ModelPickerLabels;
  required?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  controller: ModelPickerController;
}

export interface PickerPanelProps {
  baseId: string;
  panelId: string;
  listboxRef: RefObject<HTMLDivElement | null>;
  surface: ModelPickerSurface;
  side: ModelPickerSide;
  align: ModelPickerAlign;
  showAllGroup: boolean;
  showThinking: boolean;
  showWebSearch: boolean;
  currencySymbol: string;
  formatLatency?: (ms: number, thinking: boolean, effort: ModelPickerEffort) => string;
  formatPrice?: (pricePerM: number) => string;
  labels: ModelPickerLabels;
  required?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  locked?: boolean;
  controller: ModelPickerController;
}

function PickerSectionHeading({
  group,
  surface,
}: {
  group: PickerGroup;
  surface: ModelPickerSurface;
}) {
  const styles = modelPickerSurfaceStyles[surface];
  return (
    <div
      role="presentation"
      data-slot="model-picker-section-header"
      className={styles.sectionHeader}
    >
      <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
        {group.icon && (
          <span aria-hidden="true" className="inline-flex shrink-0">
            {group.icon}
          </span>
        )}
        <span className="truncate">{group.label}</span>
      </span>
      {group.meta && (
        <span className="shrink-0 text-[10px] font-normal text-muted-foreground">{group.meta}</span>
      )}
    </div>
  );
}

function PickerSectionBlock(props: {
  baseId: string;
  section: PickerModelSection;
  surface: ModelPickerSurface;
  autoMatchLabel: string;
  controller: ModelPickerController;
}) {
  const { baseId, section, surface, autoMatchLabel, controller } = props;
  const styles = modelPickerSurfaceStyles[surface];
  return (
    <div className="flex flex-col gap-0.5">
      {section.dividerBefore && <div className={cn("my-0.5", styles.divider)} />}
      {section.group && <PickerSectionHeading group={section.group} surface={surface} />}
      {section.entries.map(({ model, flatIndex }) => {
        const isPreview = flatIndex === controller.previewIndex;
        return (
          <ModelOptionRow
            key={model.id}
            id={`${baseId}-opt-${flatIndex}`}
            model={model}
            selected={flatIndex === controller.selectedVisibleIndex}
            barsHighlighted={isPreview}
            rowHighlighted={controller.isExploring && isPreview}
            dimmed={controller.isExploring && !isPreview}
            autoMatchLabel={autoMatchLabel}
            surface={surface}
            onSelect={() => controller.selectByVisibleIndex(flatIndex, true)}
            onHover={() => controller.setHoveredIndex(flatIndex)}
          />
        );
      })}
    </div>
  );
}

function PickerListHeader({
  surface,
  labels,
  activeMeta,
}: {
  surface: ModelPickerSurface;
  labels: ModelPickerLabels;
  activeMeta?: string;
}) {
  const styles = modelPickerSurfaceStyles[surface];
  return (
    <div data-slot="model-picker-header" className={styles.header}>
      <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
        <span className={styles.headerText}>{labels.modelColumn}</span>
        {activeMeta && (
          <span className="truncate text-[10px] font-normal text-muted-foreground">
            · {activeMeta}
          </span>
        )}
      </span>
      <div data-slot="model-picker-metrics" className="flex items-center gap-2 text-center">
        <span className={cn("w-10", styles.headerText)}>{labels.speedColumn}</span>
        <span className={cn("w-10", styles.headerText)}>{labels.qualityColumn}</span>
        <span className={cn("w-10", styles.headerText)}>{labels.costColumn}</span>
      </div>
    </div>
  );
}

function PickerListSection(props: PickerListSectionProps) {
  const { baseId, listboxRef, surface, labels, required, readOnly, invalid, controller } = props;
  const activeOptionId =
    controller.visibleModels.length > 0 ? `${baseId}-opt-${controller.activeIndex}` : undefined;
  const activeMeta = controller.groupLayout === "tabs" ? controller.activeGroup?.meta : undefined;

  return (
    <>
      <PickerListHeader surface={surface} labels={labels} activeMeta={activeMeta} />
      <div
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 自定义模型列表包含多列评分条与图标，原生 select 无法承载
        role="listbox"
        ref={listboxRef}
        tabIndex={0}
        aria-label={labels.modelListLabel}
        aria-required={required || undefined}
        aria-readonly={readOnly || undefined}
        aria-invalid={invalid || undefined}
        aria-activedescendant={activeOptionId}
        data-slot="model-picker-list"
        data-scrollable={controller.visibleModels.length > 5 ? "true" : undefined}
        onFocus={() => controller.setListFocused(true)}
        onBlur={() => controller.setListFocused(false)}
        onPointerLeave={() => controller.setHoveredIndex(null)}
        onKeyDown={controller.onListKeyDown}
        className="flex flex-col gap-0.5 p-1 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        {controller.visibleModels.length === 0 ? (
          <div
            data-slot="model-picker-empty"
            className="px-3 py-6 text-center text-xs text-muted-foreground"
          >
            {labels.empty}
          </div>
        ) : (
          controller.sections.map((section) => (
            <PickerSectionBlock
              key={section.key}
              baseId={baseId}
              section={section}
              surface={surface}
              autoMatchLabel={labels.autoMatch}
              controller={controller}
            />
          ))
        )}
      </div>
    </>
  );
}

function renderPanelFooter(props: PickerPanelProps) {
  const { controller, currencySymbol, formatLatency, formatPrice, surface, labels } = props;
  return (
    <PickerFooter
      model={controller.previewModel}
      thinking={controller.thinking}
      effort={controller.effort}
      currencySymbol={currencySymbol}
      formatLatency={formatLatency}
      formatPrice={formatPrice}
      surface={surface}
      labels={labels}
    />
  );
}

function PickerPanelCard(props: PickerPanelProps) {
  const { surface, labels, controller } = props;
  const styles = modelPickerSurfaceStyles[surface];
  return (
    <div className={styles.panelCard}>
      <PickerGroupTabs
        surface={surface}
        showAllGroup={props.showAllGroup}
        labels={labels}
        listboxRef={props.listboxRef}
        controller={controller}
      />
      <PickerListSection
        baseId={props.baseId}
        listboxRef={props.listboxRef}
        surface={surface}
        labels={labels}
        required={props.required}
        readOnly={props.readOnly}
        invalid={props.invalid}
        controller={controller}
      />
      <PickerSettingsSection
        showThinking={props.showThinking}
        showWebSearch={props.showWebSearch}
        locked={props.locked}
        surface={surface}
        labels={labels}
        controller={controller}
      />
      {surface === "clean" && renderPanelFooter(props)}
    </div>
  );
}

export function PickerPanel(props: PickerPanelProps) {
  const { surface, side, align, labels, controller } = props;
  const styles = modelPickerSurfaceStyles[surface];
  const panelRef = useRef<HTMLDivElement | null>(null);
  const shiftX = useViewportClampShift(panelRef, controller.open);

  return (
    <div
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 锚定式非模态浮层使用 role="dialog" 配合 inert 控制交互边界
      role="dialog"
      ref={panelRef}
      id={props.panelId}
      aria-label={labels.panelLabel}
      data-slot="model-picker-panel"
      data-open={controller.open ? "true" : "false"}
      data-grouped={controller.hasGroups ? "true" : undefined}
      data-side={side}
      data-align={align}
      inert={!controller.open}
      style={{ "--mp-shift-x": `${shiftX}px` } as CSSProperties}
      className={styles.panelShell}
    >
      <PickerPanelCard {...props} />
      {surface === "classic" && renderPanelFooter(props)}
    </div>
  );
}
