"use client";

/**
 * SignaturePad：手写签名板。Pointer Events + setPointerCapture 采集笔画，
 * 速度自适应线宽 + 二次贝塞尔平滑，DPR 适配并在容器尺寸变化时按原始笔画重绘。
 * 值为笔画 JSON 字符串（受控成对），ref 暴露 undo/redo/clear/toDataURL/toSVG 命令式 API。
 */
import { cn } from "@matt-ui/utils";
import {
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { paintStrokes, resolvePenColor, SignatureCanvas } from "./signature-pad-canvas.js";
import type { PenOptions } from "./signature-pad-canvas.js";
import {
  serializeStrokes,
  strokesToSVG,
  toVirtualPoint,
  VIRTUAL_SPACE,
} from "./signature-pad-engine.js";
import type { Stroke } from "./signature-pad-engine.js";
import type {
  SignaturePadLabels,
  SignaturePadProps,
  SignaturePadRef,
} from "./signature-pad.types.js";
import {
  DEFAULT_SIGNATURE_PAD_LABELS,
  signaturePadPlaceholderVariants,
  signaturePadRootVariants,
} from "./signature-pad.variants.js";
import { useSignatureStrokes } from "./use-signature-strokes.js";

interface PenSpec {
  penColor?: string;
  minWidth: number;
  maxWidth: number;
}

/** 栅格化导出：离屏画布按 scale 放大重绘；jpeg 铺白底 */
const rasterize = (
  source: HTMLCanvasElement | null,
  pen: PenSpec,
  strokes: Stroke[],
  format: "png" | "jpeg",
  scale: number,
) => {
  if (!source || typeof document === "undefined") return "";
  const offscreen = document.createElement("canvas");
  const ratio = (source.width / VIRTUAL_SPACE) * scale;
  offscreen.width = Math.max(1, Math.round(VIRTUAL_SPACE * ratio));
  offscreen.height = Math.max(
    1,
    Math.round((source.height / Math.max(source.width, 1)) * offscreen.width),
  );
  const ctx = offscreen.getContext("2d");
  if (!ctx || typeof offscreen.toDataURL !== "function") return "";
  if (format === "jpeg") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, offscreen.width, offscreen.height);
  }
  paintStrokes(offscreen, strokes, null, pen);
  return offscreen.toDataURL(`image/${format}`);
};

/** 文本格式隐藏值：svg/json 直写（颜色用显式值或兜底深色），空画布输出空串 */
const serializeTextual = (strokes: Stroke[], format: "svg" | "json", pen: PenSpec) => {
  if (strokes.length === 0) return "";
  if (format === "json") return serializeStrokes(strokes);
  return strokesToSVG(strokes, {
    size: 300,
    minWidth: pen.minWidth,
    maxWidth: pen.maxWidth,
    penColor: pen.penColor ?? "#171717",
  });
};

type Machine = ReturnType<typeof useSignatureStrokes>;

interface PointerDeps {
  interactive: boolean;
  stylusOnly?: boolean;
  machine: Machine;
}

/** 指针事件处理：按下起笔（捕获指针）、移动续笔、抬起/取消收笔 */
const buildPointerHandlers = ({ interactive, stylusOnly, machine }: PointerDeps) => ({
  onPointerStart: (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!interactive || (stylusOnly && event.pointerType !== "pen")) return;
    if (event.button !== 0) return;
    const point = toVirtualPoint(
      event.clientX,
      event.clientY,
      event.currentTarget.getBoundingClientRect(),
      event.timeStamp,
    );
    if (!point) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    machine.startStroke(point);
  },
  onPointerMove: (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!machine.activeStroke) return;
    const point = toVirtualPoint(
      event.clientX,
      event.clientY,
      event.currentTarget.getBoundingClientRect(),
      event.timeStamp,
    );
    if (point) machine.extendStroke(point);
  },
  onPointerEnd: (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!machine.activeStroke) return;
    if (event.type === "pointercancel") machine.cancelStroke();
    else machine.endStroke();
  },
});

interface ImperativeDeps {
  machine: Machine;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  pen: () => PenSpec;
  minWidth: number;
  maxWidth: number;
  penColor?: string;
}

/** 命令式 API：撤销/重做/清空与导出，全部委托状态机与画布导出工具 */
const useImperativeApi = (
  { machine, canvasRef, pen, minWidth, maxWidth, penColor }: ImperativeDeps,
  ref?: SignaturePadProps["ref"],
) =>
  useImperativeHandle(ref, (): SignaturePadRef => ({
    undo: machine.undo,
    redo: machine.redo,
    clear: machine.clear,
    isEmpty: () => machine.isEmpty,
    canUndo: () => machine.canUndo,
    canRedo: () => machine.canRedo,
    toDataURL: (rasterFormat: "png" | "jpeg" = "png", scale = 2) =>
      rasterize(canvasRef.current, pen(), machine.strokes, rasterFormat, scale),
    toSVG: (size = 300) =>
      strokesToSVG(machine.strokes, {
        size,
        minWidth,
        maxWidth,
        penColor: resolvePenColor(canvasRef.current, penColor),
      }),
  }));

/** 表单隐藏值：栅格格式在笔画提交后同步（画布外部系统），文本格式渲染期纯派生 */
const useHiddenValue = (
  props: SignaturePadProps,
  machine: Machine,
  pen: () => PenSpec,
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
) => {
  const format = props.format ?? "svg";
  const isRaster = format === "png" || format === "jpeg";
  const [rasterValue, setRasterValue] = useState("");
  // oxlint-disable-next-line react-hooks/exhaustive-deps -- 误报：依赖数组已完整列出，规则要求补的空数组反而会造成死循环语义偏差
  useEffect(() => {
    if (!props.name || !isRaster) return;
    // oxlint-disable-next-line react/set-state-in-effect -- 栅格化依赖真实画布这一外部系统，无法在渲染期纯派生
    setRasterValue(rasterize(canvasRef.current, pen(), machine.strokes, format, 2));
    // 画布初次挂载时为空、栅格化输出空串，属正确初始态
  }, [props.name, isRaster, machine.strokes, format, pen, canvasRef]);
  if (!props.name) return "";
  if (isRaster) return rasterValue;
  const textual = serializeTextual(machine.strokes, format, pen()); // oxlint-disable-line react/refs -- 误报：纯数据序列化，不读取任何 ref
  return textual;
};

/** 键盘处理：Cmd/Ctrl+Z 撤销，加 Shift 重做 */
const buildKeyDownHandler = (machine: Machine) => (event: React.KeyboardEvent<HTMLDivElement>) => {
  if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "z") return;
  event.preventDefault();
  if (event.shiftKey) machine.redo();
  else machine.undo();
};

interface PadViewInput {
  props: SignaturePadProps;
  labels: SignaturePadLabels;
  machine: Machine;
  interactive: boolean;
  descriptionId: string;
  hiddenValue: string;
  pen: PenOptions;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
}

/** 呈现层：隐藏表单值、画布、占位符与右下操作区，纯函数组装 JSX */
const renderPadBody = ({
  props,
  labels,
  machine,
  interactive,
  descriptionId,
  hiddenValue,
  pen,
  canvasRef,
}: PadViewInput) => (
  <div
    data-slot="signature-pad"
    className={cn(signaturePadRootVariants({ disabled: Boolean(props.disabled) }), props.className)}
  >
    {/* oxlint-disable-next-line react/refs -- 误报：hiddenValue 为纯字符串派生值，不读取任何 ref */}
    {props.name && <input type="hidden" name={props.name} value={hiddenValue} />}
    <span id={descriptionId} hidden>
      {labels.description}
    </span>
    <SignatureCanvas
      strokes={machine.strokes}
      activeStroke={machine.activeStroke}
      pen={pen}
      interactive={interactive}
      ariaLabel={props["aria-label"] ?? labels.canvas}
      descriptionId={descriptionId}
      canvasRef={canvasRef}
      {...buildPointerHandlers({ interactive, stylusOnly: props.stylusOnly, machine })}
      onKeyDown={buildKeyDownHandler(machine)}
    />
    {machine.isEmpty && !machine.activeStroke && props.placeholder && (
      <span className={signaturePadPlaceholderVariants()}>{props.placeholder}</span>
    )}
    {props.actions && (
      <div
        data-slot="signature-pad-actions"
        className="absolute right-2 bottom-2 flex items-center gap-1.5"
      >
        {props.actions}
      </div>
    )}
  </div>
);

export const SignaturePad = (props: SignaturePadProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const descriptionId = useId();
  const machine = useSignatureStrokes(props);
  const interactive = !props.disabled && !props.readOnly;
  const minWidth = props.minWidth ?? 0.8;
  const maxWidth = props.maxWidth ?? 3.2;
  const labels = useMemo(
    () => ({ ...DEFAULT_SIGNATURE_PAD_LABELS, ...props.labels }),
    [props.labels],
  );

  const pen = useCallback(
    () => ({ penColor: props.penColor, minWidth, maxWidth }),
    [props.penColor, minWidth, maxWidth],
  );

  useImperativeApi(
    { machine, canvasRef, pen, minWidth, maxWidth, penColor: props.penColor },
    props.ref,
  );
  const hiddenValue = useHiddenValue(props, machine, pen, canvasRef);

  // oxlint-disable-next-line react/refs -- 误报：传递 ref 对象本身而非读取 .current，呈现函数仅在 JSX 属性中继续透传
  return renderPadBody({
    props,
    labels,
    machine,
    interactive,
    descriptionId,
    hiddenValue,
    pen: pen(),
    canvasRef,
  });
};
