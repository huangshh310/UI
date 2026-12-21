/**
 * PromptTray 的状态管理、异步附件队列、录音与思考计时器以及命令式句柄 Hook。
 */
import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
  type RefObject,
} from "react";
import type { PromptTrayFile, PromptTrayHandle, PromptTrayProps } from "./prompt-tray.types.js";

const EMPTY_FILES: readonly PromptTrayFile[] = [];

export interface PromptTrayController {
  value: string;
  files: readonly PromptTrayFile[];
  modelId: string;
  modeId: string | null;
  web: boolean;
  think: boolean;
  setValue: (next: string) => void;
  setModelId: (next: string) => void;
  setModeId: (next: string | null) => void;
  setWeb: (next: boolean) => void;
  setThink: (next: boolean) => void;
  attachFiles: (incoming: readonly PromptTrayFile[]) => void;
  removeFile: (fileId: string) => void;
  sendNow: () => void;
  stopNow: () => void;
}

function usePtField<T>(
  controlled: T | undefined,
  initial: T,
  onChange: ((next: T) => void) | undefined,
) {
  const [inner, setInner] = useState<T>(initial);
  const current = controlled !== undefined ? controlled : inner;
  const ref = useRef<T>(current);

  useEffect(() => {
    ref.current = current;
  }, [current]);

  const set = useCallback(
    (next: T) => {
      ref.current = next;
      if (controlled === undefined) setInner(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );

  return { value: current, ref, set };
}

function usePtFileActions(
  filesField: ReturnType<typeof usePtField<readonly PromptTrayFile[]>>,
  onAttach: PromptTrayProps["onAttach"],
) {
  const { ref, set } = filesField;

  const removeFile = useCallback(
    (fileId: string) => {
      set(ref.current.filter((item) => item.id !== fileId));
    },
    [ref, set],
  );

  const attachFiles = useCallback(
    (incoming: readonly PromptTrayFile[]) => {
      if (incoming.length === 0) return;
      const prepared = incoming.map((item) => (onAttach ? { ...item, loading: true } : item));
      set([...ref.current, ...prepared]);
      if (!onAttach) return;

      for (const item of prepared) {
        Promise.resolve(onAttach(item))
          .then(() => {
            set(ref.current.map((cur) => (cur.id === item.id ? { ...cur, loading: false } : cur)));
          })
          .catch(() => {
            set(ref.current.filter((cur) => cur.id !== item.id));
          });
      }
    },
    [onAttach, ref, set],
  );

  return { attachFiles, removeFile };
}

export function usePromptTrayState(props: PromptTrayProps): PromptTrayController {
  const val = usePtField(props.value, props.defaultValue ?? "", props.onValueChange);
  const fls = usePtField(props.files, props.defaultFiles ?? EMPTY_FILES, props.onFilesChange);
  const mdl = usePtField(
    props.model,
    props.defaultModel ?? props.models?.[0]?.id ?? "",
    props.onModelChange,
  );
  const mod = usePtField(props.mode, props.defaultMode ?? null, props.onModeChange);
  const web = usePtField(props.web, props.defaultWeb ?? false, props.onWebChange);
  const thk = usePtField(props.think, props.defaultThink ?? false, props.onThinkChange);
  const { attachFiles, removeFile } = usePtFileActions(fls, props.onAttach);

  const sendNow = useCallback(() => {
    const text = val.ref.current;
    const attached = fls.ref.current;
    const over = props.limit !== undefined && text.length > props.limit;
    if (props.busy || props.disabled || over) return;
    if (text.trim().length === 0 && attached.length === 0) return;

    props.onSend?.({
      text,
      files: attached,
      mode: mod.ref.current,
      model: mdl.ref.current,
      web: web.ref.current,
      think: thk.ref.current,
    });
    val.set("");
    fls.set(EMPTY_FILES);
  }, [fls, mdl.ref, mod.ref, props, thk.ref, val, web.ref]);

  const stopNow = useCallback(() => props.onStop?.(), [props]);

  return {
    value: val.value,
    files: fls.value,
    modelId: mdl.value,
    modeId: mod.value,
    web: web.value,
    think: thk.value,
    setValue: val.set,
    setModelId: mdl.set,
    setModeId: mod.set,
    setWeb: web.set,
    setThink: thk.set,
    attachFiles,
    removeFile,
    sendNow,
    stopNow,
  };
}

export function usePromptTrayHandle(
  handleRef: Ref<PromptTrayHandle | null> | undefined,
  ctrl: PromptTrayController,
  textareaRef: RefObject<HTMLTextAreaElement | null>,
) {
  useImperativeHandle(
    handleRef,
    () => ({
      type: (text) => ctrl.setValue(text),
      attach: (files) => ctrl.attachFiles(files),
      mode: (id) => ctrl.setModeId(id),
      send: () => ctrl.sendNow(),
      stop: () => ctrl.stopNow(),
      focus: () => textareaRef.current?.focus(),
    }),
    [ctrl, textareaRef],
  );
}

/** 语音录制秒表（仅在 recording 为 true 时递增） */
export function usePtVoiceTimer(recording: boolean): number {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!recording) return;
    const startedAt = Date.now();
    const id = window.setInterval(() => {
      setSeconds(Math.floor((Date.now() - startedAt) / 1000));
    }, 250);
    return () => {
      window.clearInterval(id);
      setSeconds(0);
    };
  }, [recording]);

  return recording ? seconds : 0;
}

/** 深度思考耗时计时器（仅在 busy && think 时以 0.1s 精度递增） */
export function usePtThinkingTimer(active: boolean): number {
  const [tenths, setTenths] = useState(0);

  useEffect(() => {
    if (!active) return;
    const startedAt = Date.now();
    const id = window.setInterval(() => {
      setTenths(Math.floor((Date.now() - startedAt) / 100));
    }, 100);
    return () => {
      window.clearInterval(id);
      setTenths(0);
    };
  }, [active]);

  return active ? tenths / 10 : 0;
}

export function usePtClickOutside(
  containerRef: RefObject<HTMLElement | null>,
  popoverRef: RefObject<HTMLElement | null>,
  active: boolean,
  onClose: () => void,
) {
  useEffect(() => {
    if (!active) return;
    const handlePointer = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      const inRoot = containerRef.current?.contains(target) ?? false;
      const inPopover = popoverRef.current?.contains(target) ?? false;
      if (!inRoot && !inPopover) onClose();
    };
    document.addEventListener("pointerdown", handlePointer);
    return () => document.removeEventListener("pointerdown", handlePointer);
  }, [active, containerRef, onClose, popoverRef]);
}

export interface PtFloatingPos {
  left: number;
  top?: number;
  bottom?: number;
}

function computeFloatingPos(
  anchor: HTMLElement,
  align: "left" | "right",
  width: number,
  estimatedHeight: number,
): PtFloatingPos {
  const rect = anchor.getBoundingClientRect();
  const gap = 6;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const rawLeft = align === "right" ? rect.right - width : rect.left;
  const left = Math.max(8, Math.min(rawLeft, vw - width - 8));
  const spaceBelow = vh - rect.bottom - gap;
  const spaceAbove = rect.top - gap;
  if (spaceBelow < estimatedHeight && spaceAbove > spaceBelow) {
    return { left, bottom: Math.max(8, vh - rect.top + gap) };
  }
  return { left, top: rect.bottom + gap };
}

export function usePtFloatingPosition(
  anchorRef: RefObject<HTMLElement | null>,
  open: boolean,
  align: "left" | "right",
  width: number,
  estimatedHeight: number,
): PtFloatingPos | null {
  const [pos, setPos] = useState<PtFloatingPos | null>(null);

  useEffect(() => {
    if (!open) return;
    const update = () => {
      const anchor = anchorRef.current;
      if (!anchor) return;
      setPos(computeFloatingPos(anchor, align, width, estimatedHeight));
    };
    const raf = requestAnimationFrame(update);
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
      setPos(null);
    };
  }, [align, anchorRef, estimatedHeight, open, width]);

  return open ? pos : null;
}
