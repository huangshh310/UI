"use client";

/**
 * AnimatedFileUpload 状态管理与适配器上传生命周期。
 * 支持受控（files）与非受控（defaultFiles），卸载或移除文件时自动中止上传并回收对象 URL。
 */
import { useEffect, useRef, useState } from "react";
import type {
  AnimatedFileUploadLabels,
  UploadAdapter,
  UploadFileItem,
} from "./animated-file-upload.types.js";
import { createPreviewUrl, revokePreviewUrl, validateFiles } from "./upload-helpers.js";

interface UseFileUploadOptions {
  accept?: string;
  multiple: boolean;
  maxSize?: number;
  maxFiles?: number;
  disabled: boolean;
  readOnly: boolean;
  files?: UploadFileItem[];
  defaultFiles?: UploadFileItem[];
  uploadAdapter?: UploadAdapter;
  onFilesChange?: (files: UploadFileItem[]) => void;
  formatSize: (bytes: number) => string;
  labels: AnimatedFileUploadLabels;
}

const buildItem = (file: File, id: string, hasAdapter: boolean): UploadFileItem => ({
  id,
  file,
  name: file.name,
  size: file.size,
  type: file.type,
  previewUrl: createPreviewUrl(file),
  status: hasAdapter ? "uploading" : "ready",
  progress: hasAdapter ? 0 : 100,
});

const patchRow = (
  items: UploadFileItem[],
  id: string,
  patch: Partial<UploadFileItem>,
): UploadFileItem[] => items.map((row) => (row.id === id ? { ...row, ...patch } : row));

const cleanupItems = (items: UploadFileItem[], controllers: Map<string, AbortController>) => {
  for (const ctrl of controllers.values()) ctrl.abort();
  controllers.clear();
  for (const item of items) revokePreviewUrl(item.previewUrl);
};

interface TaskRuntime {
  adapter: UploadAdapter;
  fallbackError: string;
  controllers: Map<string, AbortController>;
  commit: (updater: (prev: UploadFileItem[]) => UploadFileItem[]) => void;
}

const runUploadTask = (item: UploadFileItem, runtime: TaskRuntime) => {
  const { adapter, fallbackError, controllers, commit } = runtime;
  const controller = new AbortController();
  controllers.set(item.id, controller);

  adapter(item.file, {
    signal: controller.signal,
    onProgress: (percent) => {
      if (controller.signal.aborted) return;
      commit((prev) => patchRow(prev, item.id, { status: "uploading", progress: percent }));
    },
  })
    .then(() => {
      controllers.delete(item.id);
      if (controller.signal.aborted) return;
      commit((prev) =>
        patchRow(prev, item.id, { status: "success", progress: 100, error: undefined }),
      );
    })
    .catch((err: unknown) => {
      controllers.delete(item.id);
      if (controller.signal.aborted) return;
      const message = err instanceof Error ? err.message : fallbackError;
      commit((prev) => patchRow(prev, item.id, { status: "error", error: message }));
    });
};

const createBatch = (accepted: File[], seqRef: { current: number }, hasAdapter: boolean) =>
  accepted.map((file) => {
    seqRef.current += 1;
    return buildItem(file, `upload-${seqRef.current}`, hasAdapter);
  });

const abortItem = (id: string, controllers: Map<string, AbortController>) => {
  controllers.get(id)?.abort();
  controllers.delete(id);
};

interface EnqueueContext {
  options: UseFileUploadOptions;
  state: { files: UploadFileItem[]; adapter?: UploadAdapter };
  seqRef: { current: number };
  controllers: Map<string, AbortController>;
  setErrorMessage: (msg: string | null) => void;
  commit: (updater: (prev: UploadFileItem[]) => UploadFileItem[]) => void;
}

const enqueueFiles = (incoming: File[], ctx: EnqueueContext) => {
  const { options, state, seqRef, controllers, setErrorMessage, commit } = ctx;
  if (options.disabled || options.readOnly) return;
  const list = options.multiple ? incoming : incoming.slice(0, 1);
  const { accepted, errors } = validateFiles(
    list,
    options.multiple ? state.files.length : 0,
    options,
  );
  setErrorMessage(errors.length > 0 ? errors.join("；") : null);
  if (accepted.length === 0) return;

  const created = createBatch(accepted, seqRef, Boolean(state.adapter));
  if (!options.multiple) cleanupItems(state.files, controllers);
  commit((prev) => (options.multiple ? [...prev, ...created] : created));
  if (state.adapter) {
    const runtime: TaskRuntime = {
      adapter: state.adapter,
      fallbackError: options.labels.statusError,
      controllers,
      commit,
    };
    for (const item of created) runUploadTask(item, runtime);
  }
};

const removeRow = (
  id: string,
  state: { files: UploadFileItem[] },
  controllers: Map<string, AbortController>,
  commit: (updater: (prev: UploadFileItem[]) => UploadFileItem[]) => void,
) => {
  abortItem(id, controllers);
  revokePreviewUrl(state.files.find((row) => row.id === id)?.previewUrl);
  commit((prev) => prev.filter((row) => row.id !== id));
};

const retryRow = (
  id: string,
  state: { files: UploadFileItem[]; adapter?: UploadAdapter; fallbackError: string },
  controllers: Map<string, AbortController>,
  commit: (updater: (prev: UploadFileItem[]) => UploadFileItem[]) => void,
) => {
  const target = state.files.find((row) => row.id === id);
  if (!target || !state.adapter) return;
  commit((prev) => patchRow(prev, id, { status: "uploading", progress: 0, error: undefined }));
  runUploadTask(target, {
    adapter: state.adapter,
    fallbackError: state.fallbackError,
    controllers,
    commit,
  });
};

function useSyncUploadRef(
  files: UploadFileItem[],
  controlled: boolean,
  options: UseFileUploadOptions,
) {
  const ref = useRef({
    files,
    controlled,
    onChange: options.onFilesChange,
    adapter: options.uploadAdapter,
    fallbackError: options.labels.statusError,
  });
  useEffect(() => {
    ref.current.files = files;
    ref.current.controlled = controlled;
    ref.current.onChange = options.onFilesChange;
    ref.current.adapter = options.uploadAdapter;
    ref.current.fallbackError = options.labels.statusError;
  }, [files, controlled, options.onFilesChange, options.uploadAdapter, options.labels.statusError]);
  return ref;
}

export const useFileUpload = (options: UseFileUploadOptions) => {
  const [innerFiles, setInnerFiles] = useState<UploadFileItem[]>(() => options.defaultFiles ?? []);
  const files = options.files ?? innerFiles;
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const seqRef = useRef(0);
  const controllersRef = useRef(new Map<string, AbortController>());
  const stateRef = useSyncUploadRef(files, options.files !== undefined, options);

  useEffect(() => () => cleanupItems(stateRef.current.files, controllersRef.current), [stateRef]);

  const commit = (updater: (prev: UploadFileItem[]) => UploadFileItem[]) => {
    const next = updater(stateRef.current.files);
    if (!stateRef.current.controlled) {
      stateRef.current.files = next;
      setInnerFiles(next);
    }
    stateRef.current.onChange?.(next);
  };

  const locked = options.disabled || options.readOnly;
  const addFiles = (incoming: File[]) =>
    enqueueFiles(incoming, {
      options,
      state: stateRef.current,
      seqRef,
      controllers: controllersRef.current,
      setErrorMessage,
      commit,
    });
  const clearAll = () => {
    if (locked) return;
    cleanupItems(stateRef.current.files, controllersRef.current);
    setErrorMessage(null);
    commit(() => []);
  };

  return {
    files,
    errorMessage,
    addFiles,
    removeFile: (id: string) => {
      if (!locked) removeRow(id, stateRef.current, controllersRef.current, commit);
    },
    retryFile: (id: string) => {
      if (!locked) retryRow(id, stateRef.current, controllersRef.current, commit);
    },
    clearAll,
  };
};
