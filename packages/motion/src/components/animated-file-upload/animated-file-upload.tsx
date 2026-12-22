"use client";

/**
 * AnimatedFileUpload：支持拖拽高光、紧凑模式、文件校验、缩略图预览与适配器上传进度的动效上传组件。
 * 交互基于原生 <input type="file"> 与 HTML Drag & Drop；拖拽图标上浮与文件列表进出场由 motion 驱动。
 */
import { cn } from "@matt-ui/utils";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useId, useMemo, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import type {
  AnimatedFileUploadLabels,
  AnimatedFileUploadProps,
  AnimatedFileUploadVariant,
  UploadFileItem,
} from "./animated-file-upload.types.js";
import { DropzoneButton } from "./upload-dropzone.js";
import { DEFAULT_ANIMATED_FILE_UPLOAD_LABELS, formatFileSize } from "./upload-helpers.js";
import { UploadRow } from "./upload-row.js";
import { useFileUpload } from "./use-file-upload.js";

function nativeDivProps(props: AnimatedFileUploadProps) {
  const {
    name: _name,
    accept: _accept,
    multiple: _multiple,
    maxSize: _maxSize,
    maxFiles: _maxFiles,
    files: _files,
    defaultFiles: _defaultFiles,
    disabled: _disabled,
    readOnly: _readOnly,
    required: _required,
    variant: _variant,
    compact: _compact,
    showMetaBadges: _showMetaBadges,
    error: _error,
    label: _label,
    description: _description,
    uploadAdapter: _uploadAdapter,
    onFilesChange: _onFilesChange,
    formatSize: _formatSize,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

interface FileListSectionProps {
  files: UploadFileItem[];
  disabled: boolean;
  readOnly: boolean;
  reduceMotion: boolean;
  formatSize: (bytes: number) => string;
  labels: AnimatedFileUploadLabels;
  onClear: () => void;
  onRemove: (id: string) => void;
  onRetry: (id: string) => void;
}

const FileListSection = (p: FileListSectionProps) => {
  const totalBytes = p.files.reduce((sum, item) => sum + item.size, 0);
  return (
    <div data-slot="upload-list" className="flex flex-col gap-2">
      <div className="flex items-center justify-between px-1">
        <span className="font-mono text-[11px] font-medium tracking-wider text-muted-foreground tabular-nums uppercase">
          {p.labels.selectedSummary(p.files.length, p.formatSize(totalBytes))}
        </span>
        {!p.readOnly && (
          <button
            type="button"
            disabled={p.disabled}
            onClick={p.onClear}
            className="cursor-pointer rounded-md border border-solid border-transparent bg-transparent px-1.5 py-0.5 font-sans text-xs text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50"
          >
            {p.labels.clearAll}
          </button>
        )}
      </div>
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        <AnimatePresence initial={false}>
          {p.files.map((item) => (
            <UploadRow
              key={item.id}
              item={item}
              disabled={p.disabled}
              readOnly={p.readOnly}
              reduceMotion={p.reduceMotion}
              formatSize={p.formatSize}
              labels={p.labels}
              onRemove={p.onRemove}
              onRetry={p.onRetry}
            />
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
};

const ErrorAlert = ({ id, message }: { id: string; message: ReactNode }) => (
  <p
    id={id}
    role="alert"
    data-slot="upload-error"
    className="m-0 rounded-xl border border-solid border-destructive/40 bg-destructive/6 px-3 py-2 text-xs text-destructive dark:border-destructive/75"
  >
    {message}
  </p>
);

interface UploadConfig {
  multiple: boolean;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  variant: AnimatedFileUploadVariant;
  compact: boolean;
  showMetaBadges: boolean;
  label: ReactNode;
  description: ReactNode;
  formatSize: (bytes: number) => string;
}

const resolveUploadConfig = (
  props: AnimatedFileUploadProps,
  labels: AnimatedFileUploadLabels,
): UploadConfig => ({
  multiple: props.multiple !== false,
  disabled: Boolean(props.disabled),
  readOnly: Boolean(props.readOnly),
  required: Boolean(props.required),
  variant: props.variant ?? "default",
  compact: Boolean(props.compact),
  showMetaBadges: props.showMetaBadges !== false,
  label: props.label ?? labels.defaultLabel,
  description: props.description ?? labels.defaultDescription,
  formatSize: props.formatSize ?? formatFileSize,
});

interface HiddenFileInputProps {
  inputRef: React.RefObject<HTMLInputElement | null>;
  name?: string;
  accept?: string;
  multiple: boolean;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  invalid: boolean;
  ariaLabel: string;
  onFiles: (files: File[]) => void;
}

const HiddenFileInput = ({ inputRef, ...p }: HiddenFileInputProps) => (
  <input
    ref={inputRef}
    type="file"
    name={p.name}
    tabIndex={-1}
    aria-hidden="true"
    aria-label={p.ariaLabel}
    aria-invalid={p.invalid || undefined}
    aria-required={p.required || undefined}
    aria-readonly={p.readOnly || undefined}
    accept={p.accept}
    multiple={p.multiple}
    disabled={p.disabled || p.readOnly}
    required={p.required}
    onChange={(event: ChangeEvent<HTMLInputElement>) => {
      const picked = Array.from(event.target.files ?? []);
      if (picked.length > 0) p.onFiles(picked);
      event.target.value = "";
    }}
    className="sr-only"
  />
);

const AnimatedUploadList = ({
  state,
  cfg,
  labels,
  reduceMotion,
}: {
  state: ReturnType<typeof useFileUpload>;
  cfg: UploadConfig;
  labels: AnimatedFileUploadLabels;
  reduceMotion: boolean;
}) => (
  <AnimatePresence initial={false}>
    {state.files.length > 0 && (
      <motion.div
        key="upload-list-section"
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: reduceMotion ? 0 : 0.16 } }}
      >
        <FileListSection
          files={state.files}
          disabled={cfg.disabled}
          readOnly={cfg.readOnly}
          reduceMotion={reduceMotion}
          formatSize={cfg.formatSize}
          labels={labels}
          onClear={state.clearAll}
          onRemove={state.removeFile}
          onRetry={state.retryFile}
        />
      </motion.div>
    )}
  </AnimatePresence>
);

export const AnimatedFileUpload = (props: AnimatedFileUploadProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const errorId = useId();
  const [dragging, setDragging] = useState(false);
  const reduceMotion = Boolean(useReducedMotion());
  const labels = useMemo(
    () => ({ ...DEFAULT_ANIMATED_FILE_UPLOAD_LABELS, ...props.labels }),
    [props.labels],
  );
  const cfg = resolveUploadConfig(props, labels);
  const state = useFileUpload({ ...props, ...cfg, labels });
  const activeError = state.errorMessage ?? props.error ?? null;
  const invalid = Boolean(activeError);

  return (
    <div
      data-slot="animated-file-upload"
      data-variant={cfg.variant}
      data-compact={cfg.compact ? "" : undefined}
      data-disabled={cfg.disabled ? "" : undefined}
      data-readonly={cfg.readOnly ? "" : undefined}
      data-invalid={invalid ? "" : undefined}
      className={cn("flex w-full max-w-md flex-col gap-3 font-sans", props.className)}
      {...nativeDivProps(props)}
    >
      <HiddenFileInput
        {...cfg}
        inputRef={inputRef}
        name={props.name}
        accept={props.accept}
        invalid={invalid}
        ariaLabel={labels.fileInput}
        onFiles={state.addFiles}
      />
      <DropzoneButton
        {...cfg}
        {...{ dragging, invalid, errorId, reduceMotion, labels }}
        maxSize={props.maxSize}
        maxFiles={props.maxFiles}
        onBrowse={() => inputRef.current?.click()}
        onDragState={setDragging}
        onDropFiles={state.addFiles}
      />
      {activeError && <ErrorAlert id={errorId} message={activeError} />}
      <AnimatedUploadList state={state} cfg={cfg} labels={labels} reduceMotion={reduceMotion} />
    </div>
  );
};
