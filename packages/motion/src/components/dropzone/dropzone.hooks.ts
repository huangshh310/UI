"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { buildAddedDropzoneItems, DEFAULT_MAX_SIZE } from "./dropzone.model.js";
import type { DropzoneItem, DropzoneLabels, DropzoneProps } from "./dropzone.types.js";

type CommitFn = (updater: (prev: DropzoneItem[]) => DropzoneItem[]) => void;

export function useDropzoneItems(props: DropzoneProps) {
  const [internal, setInternal] = useState<DropzoneItem[]>(() => props.defaultItems ?? []);
  const isControlled = props.items !== undefined;
  const items = isControlled ? props.items! : internal;
  const itemsRef = useRef(items);
  const onChangeRef = useRef(props.onItemsChange);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    onChangeRef.current = props.onItemsChange;
  }, [props.onItemsChange]);

  const commit = useCallback<CommitFn>(
    (updater) => {
      const next = updater(itemsRef.current);
      itemsRef.current = next;
      if (!isControlled) setInternal(next);
      onChangeRef.current?.(next);
    },
    [isControlled],
  );

  return { items, itemsRef, commit };
}

function startFileUpload({
  id,
  file,
  controller,
  onUpload,
  fallbackError,
  controllers,
  commit,
}: {
  id: string;
  file: File;
  controller: AbortController;
  onUpload: NonNullable<DropzoneProps["onUpload"]>;
  fallbackError: string;
  controllers: Map<string, AbortController>;
  commit: CommitFn;
}) {
  const startedAt = Date.now();
  const patch = (fields: Partial<DropzoneItem>) =>
    commit((prev) => prev.map((it) => (it.id === id ? { ...it, ...fields } : it)));

  patch({ status: "uploading", progress: 0, remainingSeconds: null, error: undefined });
  void onUpload(file, {
    signal: controller.signal,
    onProgress: (raw) => {
      if (controller.signal.aborted) return;
      const progress = Math.min(1, Math.max(0, raw));
      const elapsedSec = (Date.now() - startedAt) / 1000;
      const eta = progress > 0.05 && progress < 1 ? (elapsedSec * (1 - progress)) / progress : null;
      patch({ status: "uploading", progress, remainingSeconds: eta });
    },
  })
    .then(() => {
      if (controller.signal.aborted) return;
      controllers.delete(id);
      patch({ status: "done", progress: 1, remainingSeconds: 0 });
    })
    .catch((err: unknown) => {
      if (controller.signal.aborted) return;
      controllers.delete(id);
      const error = err instanceof Error && err.message ? err.message : fallbackError;
      patch({ status: "error", remainingSeconds: null, error });
    });
}

export function useUploadRunner({
  onUpload,
  labels,
  commit,
}: {
  onUpload: DropzoneProps["onUpload"];
  labels: DropzoneLabels;
  commit: CommitFn;
}) {
  const controllersRef = useRef(new Map<string, AbortController>());

  useEffect(() => {
    const map = controllersRef.current;
    return () => {
      for (const ctrl of map.values()) ctrl.abort();
      map.clear();
    };
  }, []);

  const abortItem = useCallback((id: string) => {
    controllersRef.current.get(id)?.abort();
    controllersRef.current.delete(id);
  }, []);

  const abortAll = useCallback(() => {
    for (const ctrl of controllersRef.current.values()) ctrl.abort();
    controllersRef.current.clear();
  }, []);

  const runUpload = useCallback(
    (id: string, file: File) => {
      if (!onUpload) return;
      abortItem(id);
      const controller = new AbortController();
      controllersRef.current.set(id, controller);
      startFileUpload({
        id,
        file,
        controller,
        onUpload,
        fallbackError: labels.uploadFailed,
        controllers: controllersRef.current,
        commit,
      });
    },
    [onUpload, labels.uploadFailed, abortItem, commit],
  );

  return { runUpload, abortItem, abortAll };
}

interface HandlerDeps {
  props: DropzoneProps;
  labels: DropzoneLabels;
  formatSize: (bytes: number) => string;
  interactive: boolean;
  itemsRef: React.RefObject<DropzoneItem[]>;
  commit: CommitFn;
  runUpload: (id: string, file: File) => void;
  abortItem: (id: string) => void;
  abortAll: () => void;
}

function useIngestFiles(deps: HandlerDeps) {
  const { props, labels, formatSize, interactive, itemsRef, commit, runUpload } = deps;
  const seqRef = useRef(0);
  const maxSize = props.maxSize ?? DEFAULT_MAX_SIZE;
  const multiple = props.multiple ?? true;

  return useCallback(
    (rawFiles: File[]) => {
      if (!interactive || rawFiles.length === 0) return;
      const incoming = multiple ? rawFiles : rawFiles.slice(0, 1);
      props.onFilesDrop?.(incoming);
      const added = buildAddedDropzoneItems({
        files: incoming,
        currentCount: multiple ? itemsRef.current.length : 0,
        accept: props.accept,
        maxSize,
        maxFiles: props.maxFiles,
        hasUploader: Boolean(props.onUpload),
        formatSize,
        labels,
        nextId: () => `dz-${(seqRef.current += 1)}`,
      });
      commit((prev) => (multiple ? [...prev, ...added] : added));
      if (!props.onUpload) return;
      for (const item of added) {
        if (item.status === "uploading" && item.file) runUpload(item.id, item.file);
      }
    },
    [interactive, multiple, props, maxSize, formatSize, labels, itemsRef, commit, runUpload],
  );
}

export function useDropzoneHandlers(deps: HandlerDeps) {
  const { props, interactive, commit, runUpload, abortItem, abortAll } = deps;
  const ingestFiles = useIngestFiles(deps);

  const handleRetry = useCallback(
    (item: DropzoneItem) => {
      if (!interactive) return;
      props.onRetry?.(item);
      if (props.onUpload && item.file) runUpload(item.id, item.file);
    },
    [interactive, props, runUpload],
  );

  const handleRemove = useCallback(
    (item: DropzoneItem) => {
      if (!interactive) return;
      abortItem(item.id);
      props.onRemove?.(item);
      commit((prev) => prev.filter((it) => it.id !== item.id));
    },
    [interactive, abortItem, props, commit],
  );

  const handleClear = useCallback(() => {
    if (!interactive) return;
    abortAll();
    props.onClear?.();
    commit(() => []);
  }, [interactive, abortAll, props, commit]);

  return { ingestFiles, handleRetry, handleRemove, handleClear };
}
