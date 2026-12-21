"use client";

/**
 * Dropzone：多文件拖拽与选择上传区。
 * 组件不包含内置业务样例与模拟上传定时器：校验逻辑纯前端执行，上传与重试通过外部
 * onUpload 回调或受控 items 驱动，支持 Clean（单层卡片）与 Classic（双层托盘）双表面。
 */
import { cn } from "@matt-ui/utils";
import { AnimatePresence, useReducedMotion } from "motion/react";
import { type ChangeEvent, useId, useMemo, useRef } from "react";
import { DropzoneFooter } from "./dropzone.footer.js";
import { useDropzoneHandlers, useDropzoneItems, useUploadRunner } from "./dropzone.hooks.js";
import {
  computeDropzoneSummary,
  DEFAULT_DROPZONE_LABELS,
  DEFAULT_MAX_SIZE,
  formatAcceptText,
  formatDropzoneSize,
} from "./dropzone.model.js";
import { DropzoneFileRow } from "./dropzone.row.js";
import { DropzoneTrigger } from "./dropzone.trigger.js";
import type {
  DropzoneItem,
  DropzoneLabels,
  DropzoneProps,
  DropzoneSurface,
} from "./dropzone.types.js";
import { dzInnerCard, dzList, dzRoot } from "./dropzone.variants.js";

function nativeArticleProps(props: DropzoneProps) {
  const {
    name: _name,
    accept: _accept,
    multiple: _multiple,
    maxSize: _maxSize,
    maxFiles: _maxFiles,
    surface: _surface,
    hint: _hint,
    items: _items,
    defaultItems: _defaultItems,
    disabled: _disabled,
    readOnly: _readOnly,
    required: _required,
    error: _error,
    onUpload: _onUpload,
    onItemsChange: _onItemsChange,
    onFilesDrop: _onFilesDrop,
    onRetry: _onRetry,
    onRemove: _onRemove,
    onClear: _onClear,
    formatSize: _formatSize,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function DropzoneFileList({
  items,
  surface,
  interactive,
  allowRetry,
  reducedMotion,
  formatSize,
  labels,
  onRetry,
  onRemove,
}: {
  items: DropzoneItem[];
  surface: DropzoneSurface;
  interactive: boolean;
  allowRetry: boolean;
  reducedMotion: boolean;
  formatSize: (bytes: number) => string;
  labels: DropzoneLabels;
  onRetry: (item: DropzoneItem) => void;
  onRemove: (item: DropzoneItem) => void;
}) {
  if (items.length === 0) return null;
  return (
    <ul aria-label={labels.listAriaLabel} data-slot="dropzone-list" className={dzList}>
      <AnimatePresence initial={false}>
        {items.map((item) => (
          <DropzoneFileRow
            key={item.id}
            item={item}
            surface={surface}
            interactive={interactive}
            allowRetry={allowRetry}
            reducedMotion={reducedMotion}
            formatSize={formatSize}
            labels={labels}
            onRetry={onRetry}
            onRemove={onRemove}
          />
        ))}
      </AnimatePresence>
    </ul>
  );
}

function DropzoneHiddenInput({
  inputRef,
  props,
  interactive,
  ariaLabel,
  onIngest,
}: {
  inputRef: React.RefObject<HTMLInputElement | null>;
  props: DropzoneProps;
  interactive: boolean;
  ariaLabel: string;
  onIngest: (files: File[]) => void;
}) {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files ? Array.from(e.target.files) : [];
    e.target.value = "";
    onIngest(selected);
  };
  return (
    <input
      ref={inputRef}
      type="file"
      name={props.name}
      accept={props.accept?.join(",")}
      multiple={props.multiple ?? true}
      disabled={!interactive}
      required={props.required}
      aria-label={ariaLabel}
      tabIndex={-1}
      onChange={handleChange}
      className="sr-only"
    />
  );
}

function DropzoneStatusRegions({
  errorId,
  error,
  liveText,
}: {
  errorId: string;
  error: DropzoneProps["error"];
  liveText: string;
}) {
  return (
    <>
      {error && (
        <p id={errorId} role="alert" className="px-3.5 pb-2.5 text-xs text-destructive">
          {error}
        </p>
      )}
      <span className="sr-only" aria-live="polite">
        {liveText}
      </span>
    </>
  );
}

function useDropzoneController(props: DropzoneProps) {
  const formatSize = props.formatSize ?? formatDropzoneSize;
  const maxSize = props.maxSize ?? DEFAULT_MAX_SIZE;
  const labels = useMemo(() => ({ ...DEFAULT_DROPZONE_LABELS, ...props.labels }), [props.labels]);
  const interactive = !props.disabled && !props.readOnly;
  const { items, itemsRef, commit } = useDropzoneItems(props);
  const runner = useUploadRunner({ onUpload: props.onUpload, labels, commit });
  const handlers = useDropzoneHandlers({
    props,
    labels,
    formatSize,
    interactive,
    itemsRef,
    commit,
    ...runner,
  });
  const summary = useMemo(() => computeDropzoneSummary(items), [items]);
  const hintText =
    props.hint ??
    labels.defaultHint(formatAcceptText(props.accept), maxSize > 0 ? formatSize(maxSize) : null);
  const liveText =
    summary.total > 0 ? labels.liveStatus(summary.done, summary.failed, summary.total) : "";
  return { formatSize, labels, interactive, items, summary, handlers, hintText, liveText };
}

interface DropzoneBodyProps {
  ctrl: ReturnType<typeof useDropzoneController>;
  surface: DropzoneSurface;
  reducedMotion: boolean;
  allowRetry: boolean;
  onBrowseClick: () => void;
}

function DropzoneBody({
  ctrl,
  surface,
  reducedMotion,
  allowRetry,
  onBrowseClick,
}: DropzoneBodyProps) {
  const footer = (
    <DropzoneFooter
      summary={ctrl.summary}
      surface={surface}
      interactive={ctrl.interactive}
      formatSize={ctrl.formatSize}
      labels={ctrl.labels}
      onClear={ctrl.handlers.handleClear}
    />
  );

  return (
    <>
      <div className={dzInnerCard}>
        <DropzoneTrigger
          interactive={ctrl.interactive}
          reducedMotion={reducedMotion}
          hintText={ctrl.hintText}
          labels={ctrl.labels}
          onBrowseClick={onBrowseClick}
          onFilesDropped={ctrl.handlers.ingestFiles}
        />
        <DropzoneFileList
          items={ctrl.items}
          surface={surface}
          interactive={ctrl.interactive}
          allowRetry={allowRetry}
          reducedMotion={reducedMotion}
          formatSize={ctrl.formatSize}
          labels={ctrl.labels}
          onRetry={ctrl.handlers.handleRetry}
          onRemove={ctrl.handlers.handleRemove}
        />
        {surface === "clean" && footer}
      </div>
      {surface === "classic" && footer}
    </>
  );
}

export function Dropzone(props: DropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const errorId = useId();
  const reducedMotion = Boolean(useReducedMotion());
  const surface = props.surface ?? "clean";
  const ctrl = useDropzoneController(props);

  return (
    <article
      aria-label={ctrl.labels.title}
      aria-describedby={props.error ? errorId : undefined}
      data-slot="dropzone"
      data-surface={surface}
      data-disabled={props.disabled || undefined}
      data-readonly={props.readOnly || undefined}
      className={cn(dzRoot, props.className)}
      {...nativeArticleProps(props)}
    >
      <DropzoneHiddenInput
        inputRef={inputRef}
        props={props}
        interactive={ctrl.interactive}
        ariaLabel={ctrl.labels.inputAriaLabel}
        onIngest={ctrl.handlers.ingestFiles}
      />
      <DropzoneBody
        ctrl={ctrl}
        surface={surface}
        reducedMotion={reducedMotion}
        allowRetry={Boolean(props.onUpload || props.onRetry)}
        onBrowseClick={() => inputRef.current?.click()}
      />
      <DropzoneStatusRegions errorId={errorId} error={props.error} liveText={ctrl.liveText} />
    </article>
  );
}
