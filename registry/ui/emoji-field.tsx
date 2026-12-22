// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * EmojiField：圆形可拖拽惯性球面表情与符号选择器，支持六边形鱼眼放大、搜索定位、方向键导航与飞入插入动效。
 */

import { cn } from "@/lib/utils";
import { Search } from "lucide-react";
import {
  type CSSProperties,
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
  type RefObject,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const EF_KEYFRAMES_CSS = `
@keyframes matt-ef-fly {
  0% {
    opacity: 1;
    transform: translate3d(var(--ef-sx), var(--ef-sy), 0) scale(1.6);
  }
  42% {
    opacity: 1;
    transform: translate3d(var(--ef-mx), var(--ef-my), 0) scale(1.24);
  }
  88% {
    opacity: 1;
    transform: translate3d(var(--ef-ex), var(--ef-ey), 0) scale(1.06);
  }
  100% {
    opacity: 0;
    transform: translate3d(var(--ef-ex), var(--ef-ey), 0) scale(0.92);
  }
}
@keyframes matt-ef-meta-in {
  from {
    opacity: 0;
    transform: translateY(3px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.matt-ef-flyer {
  animation: matt-ef-fly 410ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
.matt-ef-meta {
  animation: matt-ef-meta-in 180ms cubic-bezier(0.22, 1, 0.36, 1) both;
}
@media (prefers-reduced-motion: reduce) {
  .matt-ef-flyer,
  .matt-ef-meta {
    animation: none !important;
  }
}
`;

export const EF_CARD_SHELL_CLASS =
  "relative w-full min-w-0 max-w-[560px] overflow-hidden rounded-[28px] border border-solid border-border/80 bg-card font-sans text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04),0_24px_48px_-28px_rgba(0,0,0,0.18)] dark:border-white/10 dark:shadow-[0_32px_64px_-24px_rgba(0,0,0,0.78)]";

export const EF_SEARCH_LABEL_CLASS =
  "flex h-11 w-full items-center gap-2.5 rounded-full bg-muted/85 px-4 transition-shadow duration-(--ui-duration-fast) focus-within:ring-2 focus-within:ring-ring/40 dark:bg-muted/70";

export const EF_SEARCH_INPUT_CLASS =
  "min-w-0 flex-1 border-0 bg-transparent font-sans text-[15px] text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-60";

export const EF_TAB_LIST_CLASS =
  "relative mx-4 mt-3 flex items-center gap-0.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

export const EF_TAB_BASE_CLASS =
  "relative z-10 inline-flex h-8 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent px-3 font-sans text-[14px] transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50";

export const EF_TAB_ACTIVE_CLASS = "font-medium text-foreground";

export const EF_TAB_IDLE_CLASS = "text-muted-foreground hover:text-foreground";

export const EF_CANVAS_STAGE_CLASS =
  "relative mx-2 mt-1 overflow-hidden rounded-2xl outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const EF_COMPOSER_SHELL_CLASS =
  "flex h-12 items-center gap-2 rounded-full border border-solid border-border/85 bg-card pr-1.5 pl-5 shadow-xs transition-colors duration-(--ui-duration-fast) focus-within:border-ring/70 dark:border-white/12";

export const EF_COMPOSER_INPUT_CLASS =
  "min-w-0 flex-1 border-0 bg-transparent font-sans text-[15px] leading-6 text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-60";

export const EF_SEND_BTN_CLASS =
  "inline-flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-foreground px-4 font-sans text-[14px] font-medium text-background transition-[opacity,transform] duration-(--ui-duration-instant) hover:opacity-90 active:scale-[0.97] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-30";
export interface EmojiFieldGlyph {
  /** 唯一标识 */
  id: string;
  /** 表情或符号字符 */
  char: string;
  /** 展示名称 */
  name: string;
  /** 可选检索关键词 */
  keywords?: string[];
  /** 是否为单色字符（居中实心圆内自动反转前景色） */
  monochrome?: boolean;
}

export interface EmojiFieldGroup {
  /** 分组唯一标识 */
  id: string;
  /** 分组展示名称 */
  label: string;
  /** 该分组下的表情或符号条目 */
  items: EmojiFieldGlyph[];
}

export interface EmojiFieldData {
  /** 表情与符号分组数据 */
  groups: EmojiFieldGroup[];
  /** 初始消息草稿文本 */
  draft?: string;
  /** 初始定位的分组标识 */
  initialGroupId?: string;
  /** 初始居中的表情或符号标识 */
  initialGlyphId?: string;
}

export interface EmojiFieldLabels {
  /** 搜索输入框占位提示 */
  searchPlaceholder: string;
  /** 分组标签栏无障碍名称 */
  groupsAriaLabel: string;
  /** 球面画布的无障碍角色描述 */
  fieldRoleDescription: string;
  /** 球面画布无障碍说明模板 */
  fieldAriaLabel: (name: string, group: string) => string;
  /** 匹配数量格式化模板 */
  foundCount: (count: number) => string;
  /** 搜索无结果提示 */
  nothingFound: string;
  /** 空数据占位文案 */
  empty: string;
  /** 底部消息框占位提示 */
  messagePlaceholder: string;
  /** 底部消息框无障碍名称 */
  messageAriaLabel: string;
  /** 发送按钮文案 */
  send: string;
}

export interface EmojiFieldHandle {
  /** 平滑移动至指定分组中心 */
  focusGroup: (groupId: string) => void;
  /** 平滑移动至指定表情或符号 */
  focusGlyph: (glyphId: string) => void;
  /** 选取当前居中的表情或符号 */
  pickCentered: () => void;
  /** 设置当前消息草稿 */
  setDraft: (text: string) => void;
  /** 重置搜索、定位与草稿至初始状态 */
  reset: () => void;
}

export interface EmojiFieldProps extends Omit<ComponentProps<"div">, "children" | "onSelect"> {
  /** 聚合数据对象；与平铺属性同时传入时，平铺属性优先级更高 */
  data?: EmojiFieldData;
  /** 表情与符号分组数据列表 */
  groups?: EmojiFieldGroup[];
  /** 受控消息草稿文本 */
  draft?: string;
  /** 非受控初始消息草稿文本 */
  defaultDraft?: string;
  /** 初始定位的分组标识 */
  initialGroupId?: string;
  /** 初始居中的表情或符号标识 */
  initialGlyphId?: string;
  /** 是否展示顶部搜索栏 */
  showSearch?: boolean;
  /** 是否展示底部消息输入与飞入动效栏 */
  showComposer?: boolean;
  /** 球面画布高度（像素） */
  fieldHeight?: number;
  /** 禁用全部交互 */
  disabled?: boolean;
  /** 只读态：允许浏览与定位，阻止插入与发送 */
  readOnly?: boolean;
  /** 外部注入的错误提示 */
  error?: ReactNode;
  /** 覆盖组件内部文案 */
  labels?: Partial<EmojiFieldLabels>;
  /** 命令式控制句柄 */
  handleRef?: Ref<EmojiFieldHandle>;
  /** 选中并插入单个表情或符号时触发 */
  onPick?: (char: string, glyph: EmojiFieldGlyph, group: EmojiFieldGroup) => void;
  /** 居中吸附的表情或符号变化时触发 */
  onCenterChange?: (glyph: EmojiFieldGlyph, group: EmojiFieldGroup) => void;
  /** 草稿文本变更回调 */
  onDraftChange?: (draft: string) => void;
  /** 点击发送按钮时触发（发送后清空非受控草稿） */
  onSend?: (text: string) => void;
}
interface EfActionsInput {
  allProps: EmojiFieldProps;
  config: ReturnType<typeof resolveEfConfig>;
  baseNodes: EfFieldNode[];
  activeNodes: EfFieldNode[];
  initialNode: EfFieldNode | null;
  centered: EfFieldNode | null;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  draftValueRef: RefObject<string>;
  commitDraft: (next: string) => void;
  setHasCaret: (active: boolean) => void;
  physics: ReturnType<typeof useEfPhysics>;
  handleCentered: (node: EfFieldNode) => void;
  applyPick: (node: EfFieldNode, sx: number, sy: number) => void;
  setQuery: (next: string) => void;
}

const useEfNavigationHandlers = (input: EfActionsInput) => {
  const { config, baseNodes, initialNode, physics, handleCentered, setQuery } = input;

  const handleQueryChange = useCallback(
    (next: string) => {
      setQuery(next);
      const nextMatches = buildEfSearchNodes(config.groups, next);
      if (next.trim().length > 0 && nextMatches[0]) {
        handleCentered(nextMatches[0]);
        physics.panToNode(nextMatches[0], true);
      } else if (next.trim().length === 0 && initialNode) {
        handleCentered(initialNode);
        physics.panToNode(initialNode);
      }
    },
    [config.groups, handleCentered, initialNode, physics, setQuery],
  );

  const handleSelectGroup = useCallback(
    (groupId: string) => {
      setQuery("");
      const target = baseNodes.find((node) => node.group.id === groupId);
      if (!target) return;
      handleCentered(target);
      physics.panToNode(target);
    },
    [baseNodes, handleCentered, physics, setQuery],
  );

  return { handleQueryChange, handleSelectGroup };
};

const useEfResetAction = (input: EfActionsInput) => {
  const { config, initialNode, commitDraft, setHasCaret, physics, handleCentered, setQuery } =
    input;
  return useCallback(() => {
    setQuery("");
    setHasCaret(false);
    commitDraft(config.defaultDraft);
    if (initialNode) {
      handleCentered(initialNode);
      physics.panToNode(initialNode);
    }
  }, [
    commitDraft,
    config.defaultDraft,
    handleCentered,
    initialNode,
    physics,
    setHasCaret,
    setQuery,
  ]);
};

const useEfHandleBinding = (
  input: EfActionsInput,
  handleSelectGroup: (groupId: string) => void,
  pickCentered: () => void,
) => {
  const { allProps, baseNodes, commitDraft, physics, handleCentered } = input;
  const reset = useEfResetAction(input);
  const focusGlyph = useCallback(
    (glyphId: string) => {
      const target = baseNodes.find((node) => node.glyph.id === glyphId);
      if (!target) return;
      handleCentered(target);
      physics.panToNode(target);
    },
    [baseNodes, handleCentered, physics],
  );

  useImperativeHandle(
    allProps.handleRef,
    () => ({
      focusGroup: handleSelectGroup,
      focusGlyph,
      pickCentered,
      setDraft: commitDraft,
      reset,
    }),
    [commitDraft, focusGlyph, handleSelectGroup, pickCentered, reset],
  );
};

const useEfAllHandlers = (input: EfActionsInput) => {
  const nav = useEfNavigationHandlers(input);
  const {
    allProps,
    activeNodes,
    centered,
    canvasRef,
    draftValueRef,
    commitDraft,
    setHasCaret,
    physics,
    handleCentered,
    applyPick,
  } = input;
  const isWritable = !allProps.disabled && !allProps.readOnly;
  const { onSend } = allProps;

  const handleSend = useCallback(() => {
    const trimmed = draftValueRef.current;
    if (!isWritable || trimmed.trim().length === 0) return;
    onSend?.(trimmed);
    setHasCaret(false);
    commitDraft("");
  }, [commitDraft, draftValueRef, isWritable, onSend, setHasCaret]);

  const pickCentered = useCallback(() => {
    if (!centered) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    applyPick(centered, (rect?.width ?? 320) / 2, (rect?.height ?? 340) / 2);
  }, [applyPick, canvasRef, centered]);

  const handleCanvasKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (allProps.disabled || !centered) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        pickCentered();
        return;
      }
      const nextNode = findEfNeighborNode(activeNodes, centered, event.key);
      if (nextNode) {
        event.preventDefault();
        handleCentered(nextNode);
        physics.panToNode(nextNode);
      }
    },
    [activeNodes, allProps.disabled, centered, handleCentered, physics, pickCentered],
  );

  useEfHandleBinding(input, nav.handleSelectGroup, pickCentered);
  return { ...nav, handleCanvasKeyDown, handleSend };
};
interface EfCanvasPalette {
  surface: string;
  disc: string;
  discHover: string;
  ink: string;
  inkInvert: string;
  shadow: string;
}

interface EfProjectedNode {
  node: EfFieldNode;
  sx: number;
  sy: number;
  radius: number;
  alpha: number;
  isCenter: boolean;
  isHovered: boolean;
}

const LIGHT_FALLBACK: EfCanvasPalette = {
  surface: "#ffffff",
  disc: "#f2f3f6",
  discHover: "#e7e9ef",
  ink: "#12141a",
  inkInvert: "#ffffff",
  shadow: "rgba(18, 20, 26, 0.16)",
};

const DARK_FALLBACK: EfCanvasPalette = {
  surface: "#121318",
  disc: "#22242c",
  discHover: "#2d303b",
  ink: "#f5f6f8",
  inkInvert: "#111216",
  shadow: "rgba(0, 0, 0, 0.5)",
};

const isDarkTheme = (): boolean =>
  typeof document !== "undefined" &&
  (document.documentElement.getAttribute("data-theme") === "dark" ||
    document.documentElement.classList.contains("dark"));

const readEfCanvasPalette = (el: HTMLElement | null): EfCanvasPalette => {
  const dark = isDarkTheme();
  const fallback = dark ? DARK_FALLBACK : LIGHT_FALLBACK;
  if (!el || typeof window === "undefined") return fallback;
  const style = window.getComputedStyle(el);
  return {
    surface: style.getPropertyValue("--ui-card").trim() || fallback.surface,
    disc: style.getPropertyValue("--ui-muted").trim() || fallback.disc,
    discHover: style.getPropertyValue("--ui-accent").trim() || fallback.discHover,
    ink: style.getPropertyValue("--ui-foreground").trim() || fallback.ink,
    inkInvert: style.getPropertyValue("--ui-background").trim() || fallback.inkInvert,
    shadow: fallback.shadow,
  };
};

const MAX_THETA = Math.PI / 2 - 0.04;

const projectEfNodes = ({
  nodes,
  camX,
  camY,
  width,
  height,
  centerKey,
  hoverKey,
}: {
  nodes: EfFieldNode[];
  camX: number;
  camY: number;
  width: number;
  height: number;
  centerKey: string | null;
  hoverKey: string | null;
}): EfProjectedNode[] => {
  const cx = width / 2;
  const cy = height / 2;
  const sphereR = Math.max(112, Math.min(width, height) * 0.465);
  const projected: EfProjectedNode[] = [];

  for (const node of nodes) {
    const dx = node.x - camX;
    const dy = node.y - camY;
    const dist = Math.hypot(dx, dy);
    const theta = dist / sphereR;
    if (theta >= MAX_THETA) continue;

    const screenDist = dist > 0.001 ? sphereR * Math.sin(theta) : 0;
    const ratio = dist > 0.001 ? screenDist / dist : 0;
    const cosT = Math.cos(theta);

    const isCenter = node.key === centerKey && dist < 30;
    const isHovered = !isCenter && node.key === hoverKey;
    const baseR = (isCenter ? 23.8 : 21.8) * Math.pow(cosT, 0.92);
    const radius = Math.max(2, isHovered ? baseR * 1.05 : baseR);
    const norm = theta / MAX_THETA;
    const alpha = norm < 0.72 ? 1 : Math.max(0, 1 - (norm - 0.72) / 0.28);

    projected.push({
      node,
      sx: cx + dx * ratio,
      sy: cy + dy * ratio,
      radius,
      alpha,
      isCenter,
      isHovered,
    });
  }
  return projected;
};

const drawSingleDisc = (
  ctx: CanvasRenderingContext2D,
  item: EfProjectedNode,
  palette: EfCanvasPalette,
) => {
  ctx.save();
  ctx.globalAlpha = item.alpha;
  ctx.beginPath();
  ctx.arc(item.sx, item.sy, item.radius, 0, Math.PI * 2);
  if (item.isCenter) {
    ctx.shadowColor = palette.shadow;
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = palette.ink;
    ctx.fill();
    ctx.shadowColor = "transparent";
  } else {
    ctx.fillStyle = item.isHovered ? palette.discHover : palette.disc;
    ctx.fill();
  }

  if (item.radius >= 8.5) {
    const fontSize = Math.round(item.radius * (item.node.glyph.monochrome ? 1.02 : 1.15));
    ctx.font = `${fontSize}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = item.isCenter ? palette.inkInvert : palette.ink;
    ctx.fillText(item.node.glyph.char, item.sx, item.sy + (item.node.glyph.monochrome ? 0.5 : 1));
  }
  ctx.restore();
};

const syncCanvasSize = (canvas: HTMLCanvasElement) => {
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(1, Math.round(rect.width || canvas.width || 540));
  const height = Math.max(1, Math.round(rect.height || canvas.height || 360));
  const dpr = Math.min(2, typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1);
  const pixelW = Math.round(width * dpr);
  const pixelH = Math.round(height * dpr);
  if (canvas.width !== pixelW || canvas.height !== pixelH) {
    canvas.width = pixelW;
    canvas.height = pixelH;
  }
  return { width, height, dpr };
};

const drawEfField = ({
  canvas,
  nodes,
  camX,
  camY,
  centerKey,
  hoverKey,
  palette,
}: {
  canvas: HTMLCanvasElement;
  nodes: EfFieldNode[];
  camX: number;
  camY: number;
  centerKey: string | null;
  hoverKey: string | null;
  palette: EfCanvasPalette;
}): EfProjectedNode[] => {
  const ctx = canvas.getContext("2d");
  if (!ctx) return [];

  const { width, height, dpr } = syncCanvasSize(canvas);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const projected = projectEfNodes({ nodes, camX, camY, width, height, centerKey, hoverKey });
  for (const item of projected) {
    if (!item.isCenter) drawSingleDisc(ctx, item, palette);
  }
  const centerItem = projected.find((item) => item.isCenter);
  if (centerItem) drawSingleDisc(ctx, centerItem, palette);
  return projected;
};

const hitTestEfNode = (
  projected: EfProjectedNode[],
  localX: number,
  localY: number,
): EfProjectedNode | null => {
  let best: EfProjectedNode | null = null;
  let bestDist = Number.POSITIVE_INFINITY;
  for (const item of projected) {
    const dist = Math.hypot(localX - item.sx, localY - item.sy);
    if (dist <= Math.max(14, item.radius + 4) && dist < bestDist) {
      bestDist = dist;
      best = item;
    }
  }
  return best;
};
const useEfDraftState = (
  draft: string | undefined,
  defaultDraft: string,
  onDraftChange?: (next: string) => void,
) => {
  const [innerDraft, setInnerDraft] = useState(defaultDraft);
  const value = draft !== undefined ? draft : innerDraft;
  const valueRef = useRef(value);
  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  const commit = useCallback(
    (next: string) => {
      if (draft === undefined) setInnerDraft(next);
      onDraftChange?.(next);
    },
    [draft, onDraftChange],
  );
  return { value, valueRef, commit };
};

const useEfRefs = () => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const composerRef = useRef<HTMLInputElement | null>(null);
  const hasCaretRef = useRef(false);

  const onRootNode = useCallback((node: HTMLDivElement | null) => {
    rootRef.current = node;
  }, []);
  const onCanvasNode = useCallback((node: HTMLCanvasElement | null) => {
    canvasRef.current = node;
  }, []);
  const onComposerNode = useCallback((node: HTMLInputElement | null) => {
    composerRef.current = node;
  }, []);
  const setHasCaret = useCallback((active: boolean) => {
    hasCaretRef.current = active;
  }, []);
  const onComposerInteract = useCallback(() => {
    hasCaretRef.current = true;
  }, []);
  const readHasCaret = useCallback(() => hasCaretRef.current, []);

  return {
    rootRef,
    canvasRef,
    composerRef,
    onRootNode,
    onCanvasNode,
    onComposerNode,
    setHasCaret,
    onComposerInteract,
    readHasCaret,
  };
};

const useEfPickAction = (
  allProps: EmojiFieldProps,
  dom: ReturnType<typeof useEfRefs>,
  draftState: ReturnType<typeof useEfDraftState>,
  flights: ReturnType<typeof useEfFlights>,
) => {
  const isWritable = !allProps.disabled && !allProps.readOnly;
  const { onPick, showComposer = true } = allProps;
  const { composerRef, readHasCaret, setHasCaret } = dom;
  const { commit, valueRef } = draftState;

  return useCallback(
    (node: EfFieldNode, sx: number, sy: number) => {
      if (!isWritable) return;
      const finish = () => {
        if (showComposer) {
          const { next, caret } = insertEfAtCursor(
            composerRef.current,
            valueRef.current,
            node.glyph.char,
            readHasCaret(),
          );
          commit(next);
          setHasCaret(true);
          requestAnimationFrame(() => composerRef.current?.setSelectionRange(caret, caret));
        }
        onPick?.(node.glyph.char, node.glyph, node.group);
      };
      if (showComposer) flights.launch(node.glyph.char, sx, sy, finish);
      else finish();
    },
    [
      commit,
      composerRef,
      flights,
      isWritable,
      onPick,
      readHasCaret,
      setHasCaret,
      showComposer,
      valueRef,
    ],
  );
};

const useEfFieldData = (config: ReturnType<typeof resolveEfConfig>, query: string) => {
  const baseNodes = useMemo(() => buildEfFieldNodes(config.groups), [config.groups]);
  const searchNodes = useMemo(
    () => buildEfSearchNodes(config.groups, query),
    [config.groups, query],
  );
  const isSearching = query.trim().length > 0;
  const activeNodes = isSearching && searchNodes.length > 0 ? searchNodes : baseNodes;
  const initialNode = useMemo(
    () => resolveEfInitialNode(baseNodes, config.initialGlyphId, config.initialGroupId),
    [baseNodes, config.initialGlyphId, config.initialGroupId],
  );
  return { baseNodes, searchNodes, isSearching, activeNodes, initialNode };
};

const useEfCenteredState = (
  initialNode: EfFieldNode | null,
  onCenterChange?: EmojiFieldProps["onCenterChange"],
) => {
  const [centered, setCentered] = useState<EfFieldNode | null>(initialNode);
  const handleCentered = useCallback(
    (node: EfFieldNode) => {
      setCentered(node);
      onCenterChange?.(node.glyph, node.group);
    },
    [onCenterChange],
  );
  return { centered, handleCentered };
};

const useEmojiFieldController = (allProps: EmojiFieldProps) => {
  const config = resolveEfConfig(allProps);
  const dom = useEfRefs();
  const [query, setQuery] = useState("");
  const field = useEfFieldData(config, query);
  const { centered, handleCentered } = useEfCenteredState(
    field.initialNode,
    allProps.onCenterChange,
  );
  const draftState = useEfDraftState(allProps.draft, config.defaultDraft, allProps.onDraftChange);
  const flights = useEfFlights(dom);
  const applyPick = useEfPickAction(allProps, dom, draftState, flights);
  const physics = useEfPhysics({
    nodes: field.activeNodes,
    initialNode: field.initialNode,
    rootRef: dom.rootRef,
    canvasRef: dom.canvasRef,
    disabled: Boolean(allProps.disabled),
    onCenteredNode: handleCentered,
    onTapNode: applyPick,
  });
  const handlers = useEfAllHandlers({
    allProps,
    config,
    ...field,
    centered,
    canvasRef: dom.canvasRef,
    draftValueRef: draftState.valueRef,
    commitDraft: draftState.commit,
    setHasCaret: dom.setHasCaret,
    physics,
    handleCentered,
    applyPick,
    setQuery,
  });

  return {
    config,
    dom,
    query,
    matchCount: field.isSearching ? field.searchNodes.length : null,
    activeGroupId: field.isSearching ? null : (centered?.group.id ?? null),
    centered,
    hasNodes: field.activeNodes.length > 0,
    draft: draftState.value,
    setDraft: draftState.commit,
    flights: flights.flights,
    physics,
    ...handlers,
  };
};
interface EfFlightItem {
  id: number;
  char: string;
  sx: number;
  sy: number;
  mx: number;
  my: number;
  ex: number;
  ey: number;
}

const prefersEfReducedMotion = (): boolean =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const measureComposerTextWidth = (composer: HTMLInputElement): number => {
  const text = composer.value;
  if (!text) return 2;
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return text.length * 10;
  const style = window.getComputedStyle(composer);
  ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  return ctx.measureText(text).width;
};

const computeFlightTrajectory = (
  root: HTMLDivElement,
  canvas: HTMLCanvasElement,
  composer: HTMLInputElement,
  localX: number,
  localY: number,
) => {
  const rootRect = root.getBoundingClientRect();
  const canvasRect = canvas.getBoundingClientRect();
  const composerRect = composer.getBoundingClientRect();
  if (canvasRect.width === 0 || composerRect.width === 0) return null;

  const sx = canvasRect.left - rootRect.left + localX - 12;
  const sy = canvasRect.top - rootRect.top + localY - 12;
  const textWidth = measureComposerTextWidth(composer);
  const charOffset = Math.min(composerRect.width - 24, textWidth + 2);
  const ex = composerRect.left - rootRect.left + charOffset;
  const ey = composerRect.top - rootRect.top + composerRect.height / 2 - 12;
  return { sx, sy, mx: (sx + ex) / 2, my: Math.min(sy, ey) - 42, ex, ey };
};

const useEfFlights = ({
  rootRef,
  canvasRef,
  composerRef,
}: {
  rootRef: RefObject<HTMLDivElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  composerRef: RefObject<HTMLInputElement | null>;
}) => {
  const [flights, setFlights] = useState<EfFlightItem[]>([]);
  const seqRef = useRef(0);
  const timersRef = useRef<number[]>([]);

  useEffect(
    () => () => {
      for (const id of timersRef.current) window.clearTimeout(id);
    },
    [],
  );

  const launch = useCallback(
    (char: string, localX: number, localY: number, onArrive: () => void) => {
      const root = rootRef.current;
      const canvas = canvasRef.current;
      const composer = composerRef.current;
      if (!root || !canvas || !composer || prefersEfReducedMotion()) {
        onArrive();
        return;
      }
      const arc = computeFlightTrajectory(root, canvas, composer, localX, localY);
      if (!arc) {
        onArrive();
        return;
      }
      const id = ++seqRef.current;
      setFlights((prev) => [...prev, { id, char, ...arc }]);
      const timer = window.setTimeout(() => {
        setFlights((prev) => prev.filter((item) => item.id !== id));
        onArrive();
      }, 390);
      timersRef.current.push(timer);
    },
    [canvasRef, composerRef, rootRef],
  );

  return { flights, launch };
};
const stepEfCamera = (cam: EfCameraState, nodes: EfFieldNode[], dt: number): boolean => {
  if (cam.dragging) return true;
  if (cam.targetX !== null && cam.targetY !== null) {
    const dx = cam.targetX - cam.x;
    const dy = cam.targetY - cam.y;
    if (Math.hypot(dx, dy) < 0.3 && Math.hypot(cam.vx, cam.vy) < 0.18) {
      cam.x = cam.targetX;
      cam.y = cam.targetY;
      cam.vx = 0;
      cam.vy = 0;
      return false;
    }
    const damping = Math.pow(0.76, dt);
    cam.vx = (cam.vx + dx * 0.135 * dt) * damping;
    cam.vy = (cam.vy + dy * 0.135 * dt) * damping;
    cam.x += cam.vx * dt;
    cam.y += cam.vy * dt;
    return true;
  }

  const friction = Math.pow(0.935, dt);
  cam.x += cam.vx * dt;
  cam.y += cam.vy * dt;
  cam.vx *= friction;
  cam.vy *= friction;
  if (Math.hypot(cam.vx, cam.vy) < 0.55) {
    const nearest = findEfNearestNode(nodes, cam.x, cam.y);
    if (nearest) {
      cam.targetX = nearest.x;
      cam.targetY = nearest.y;
    }
    return Boolean(nearest);
  }
  return true;
};

const useEfPaletteSync = (
  rootRef: RefObject<HTMLDivElement | null>,
  paletteRef: RefObject<EfCanvasPalette>,
  onRefresh: () => void,
) => {
  useEffect(() => {
    const sync = () => {
      paletteRef.current = readEfCanvasPalette(rootRef.current);
      onRefresh();
    };
    sync();
    if (typeof MutationObserver === "undefined") return;
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "class"],
    });
    window.addEventListener("resize", sync);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", sync);
    };
  }, [onRefresh, paletteRef, rootRef]);
};

interface UseEfPhysicsParams {
  nodes: EfFieldNode[];
  initialNode: EfFieldNode | null;
  rootRef: RefObject<HTMLDivElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  disabled: boolean;
  onCenteredNode: (node: EfFieldNode) => void;
  onTapNode: (node: EfFieldNode, sx: number, sy: number) => void;
}

interface EfRenderLoopInput {
  nodes: EfFieldNode[];
  camRef: RefObject<EfCameraState>;
  paletteRef: RefObject<EfCanvasPalette>;
  projectedRef: RefObject<EfProjectedNode[]>;
  lastKeyRef: RefObject<string | null>;
  hoverKeyRef: RefObject<string | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  onCenteredNode: (node: EfFieldNode) => void;
}

const useEfFrameRenderer = (input: EfRenderLoopInput, nodesRef: RefObject<EfFieldNode[]>) => {
  const { camRef, paletteRef, projectedRef, lastKeyRef, hoverKeyRef, canvasRef, onCenteredNode } =
    input;
  return useCallback(() => {
    const currentNodes = nodesRef.current;
    const nearest = findEfNearestNode(currentNodes, camRef.current.x, camRef.current.y);
    if (nearest && nearest.key !== lastKeyRef.current) {
      lastKeyRef.current = nearest.key;
      onCenteredNode(nearest);
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    projectedRef.current = drawEfField({
      canvas,
      nodes: currentNodes,
      camX: camRef.current.x,
      camY: camRef.current.y,
      centerKey: nearest?.key ?? null,
      hoverKey: hoverKeyRef.current,
      palette: paletteRef.current,
    });
  }, [
    camRef,
    canvasRef,
    hoverKeyRef,
    lastKeyRef,
    nodesRef,
    onCenteredNode,
    paletteRef,
    projectedRef,
  ]);
};

const useEfRenderLoop = (input: EfRenderLoopInput) => {
  const { nodes, camRef } = input;
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef(0);
  const nodesRef = useRef(nodes);
  const renderFrame = useEfFrameRenderer(input, nodesRef);

  useEffect(() => {
    nodesRef.current = nodes;
    renderFrame();
  }, [nodes, renderFrame]);
  useEffect(
    () => () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  const startLoop = useCallback(() => {
    if (rafRef.current !== null) return;
    lastFrameRef.current = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(2.2, Math.max(0.25, (now - lastFrameRef.current) / 16.667));
      lastFrameRef.current = now;
      const active = stepEfCamera(camRef.current, nodesRef.current, dt);
      renderFrame();
      rafRef.current = active ? requestAnimationFrame(tick) : null;
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [camRef, renderFrame]);

  return { renderFrame, startLoop };
};

const createInitialCamera = (node: EfFieldNode | null): EfCameraState => {
  const x = node ? node.x : 0;
  const y = node ? node.y : 0;
  return { x, y, vx: 0, vy: 0, targetX: x, targetY: y, dragging: false };
};

const useEfPhysics = (params: UseEfPhysicsParams) => {
  const { nodes, initialNode, rootRef, canvasRef, disabled, onCenteredNode, onTapNode } = params;
  const camRef = useRef<EfCameraState>(createInitialCamera(initialNode));
  const paletteRef = useRef<EfCanvasPalette>(readEfCanvasPalette(null));
  const projectedRef = useRef<EfProjectedNode[]>([]);
  const lastKeyRef = useRef<string | null>(initialNode ? initialNode.key : null);
  const hoverKeyRef = useRef<string | null>(null);

  const { renderFrame, startLoop } = useEfRenderLoop({
    nodes,
    camRef,
    paletteRef,
    projectedRef,
    lastKeyRef,
    hoverKeyRef,
    canvasRef,
    onCenteredNode,
  });
  useEfPaletteSync(rootRef, paletteRef, renderFrame);

  const panToNode = useCallback(
    (node: EfFieldNode, immediate = false) => {
      camRef.current.vx = 0;
      camRef.current.vy = 0;
      camRef.current.targetX = node.x;
      camRef.current.targetY = node.y;
      if (immediate || prefersEfReducedMotion()) {
        camRef.current.x = node.x;
        camRef.current.y = node.y;
        renderFrame();
        return;
      }
      startLoop();
    },
    [renderFrame, startLoop],
  );

  const pointer = useEfPointerDrag({
    disabled,
    camRef,
    projectedRef,
    hoverKeyRef,
    renderFrame,
    startLoop,
    panToNode,
    onTapNode,
  });
  return { ...pointer, panToNode };
};
export const DEFAULT_EMOJI_FIELD_LABELS: EmojiFieldLabels = {
  searchPlaceholder: "搜索符号与表情",
  groupsAriaLabel: "表情与符号分组",
  fieldRoleDescription: "符号球面选区",
  fieldAriaLabel: (name, group) => `${name}，${group}；方向键切换，回车插入`,
  foundCount: (count) => `${count} 项匹配`,
  nothingFound: "未找到匹配项",
  empty: "暂无可选表情或符号",
  messagePlaceholder: "输入消息",
  messageAriaLabel: "消息内容",
  send: "发送",
};

interface EfFieldNode {
  key: string;
  glyph: EmojiFieldGlyph;
  group: EmojiFieldGroup;
  x: number;
  y: number;
}

const EF_CELL_STEP = 48;
const EF_ROW_STEP = EF_CELL_STEP * (Math.sqrt(3) / 2);

// 从六边形环顶点 (-ring, ring) 出发，沿 6 条边顺次环绕一周的轴向步进向量
const HEX_RING_DIRS: ReadonlyArray<[number, number]> = [
  [1, 0],
  [1, -1],
  [0, -1],
  [-1, 0],
  [-1, 1],
  [0, 1],
];

const axialToPixel = (q: number, r: number): { x: number; y: number } => ({
  x: EF_CELL_STEP * (q + r / 2),
  y: EF_ROW_STEP * r,
});

const generateHexSpiralAxial = (count: number): Array<[number, number]> => {
  if (count <= 0) return [];
  const coords: Array<[number, number]> = [[0, 0]];
  let ring = 1;
  while (coords.length < count) {
    let q = -ring;
    let r = ring;
    for (let dir = 0; dir < 6 && coords.length < count; dir += 1) {
      const step = HEX_RING_DIRS[dir];
      if (!step) continue;
      for (let i = 0; i < ring && coords.length < count; i += 1) {
        coords.push([q, r]);
        q += step[0];
        r += step[1];
      }
    }
    ring += 1;
  }
  return coords;
};

const computeClusterRadius = (itemCount: number): number => {
  let radius = 0;
  let cap = 1;
  while (cap < itemCount) {
    radius += 1;
    cap += 6 * radius;
  }
  return radius;
};

const computeClusterAxialCenter = (groupIndex: number, spacing: number): [number, number] => {
  const spiral = generateHexSpiralAxial(groupIndex + 1);
  const [cq, cr] = spiral[groupIndex] ?? [0, 0];
  return [cq * spacing, cr * spacing];
};

const buildEfFieldNodes = (groups: EmojiFieldGroup[]): EfFieldNode[] => {
  const maxRadius = groups.reduce(
    (acc, group) => Math.max(acc, computeClusterRadius(group.items.length)),
    1,
  );
  const clusterSpacing = maxRadius * 2 + 1;
  const nodes: EfFieldNode[] = [];

  groups.forEach((group, groupIndex) => {
    const [baseQ, baseR] = computeClusterAxialCenter(groupIndex, clusterSpacing);
    const localCoords = generateHexSpiralAxial(group.items.length);
    group.items.forEach((glyph, idx) => {
      const [dq, dr] = localCoords[idx] ?? [0, 0];
      const pt = axialToPixel(baseQ + dq, baseR + dr);
      nodes.push({
        key: `${group.id}:${glyph.id}`,
        glyph,
        group,
        x: pt.x,
        y: pt.y,
      });
    });
  });
  return nodes;
};

const matchesGlyphQuery = (
  glyph: EmojiFieldGlyph,
  group: EmojiFieldGroup,
  lower: string,
): boolean =>
  glyph.name.toLowerCase().includes(lower) ||
  glyph.char.toLowerCase().includes(lower) ||
  group.label.toLowerCase().includes(lower) ||
  Boolean(glyph.keywords?.some((kw) => kw.toLowerCase().includes(lower)));

const buildEfSearchNodes = (groups: EmojiFieldGroup[], query: string): EfFieldNode[] => {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return [];
  const matched: Array<{ glyph: EmojiFieldGlyph; group: EmojiFieldGroup }> = [];
  for (const group of groups) {
    for (const glyph of group.items) {
      if (matchesGlyphQuery(glyph, group, trimmed)) matched.push({ glyph, group });
    }
  }
  const coords = generateHexSpiralAxial(matched.length);
  return matched.map((item, idx) => {
    const [q, r] = coords[idx] ?? [0, 0];
    const pt = axialToPixel(q, r);
    return {
      key: `search:${item.group.id}:${item.glyph.id}`,
      glyph: item.glyph,
      group: item.group,
      x: pt.x,
      y: pt.y,
    };
  });
};

const findEfNearestNode = (nodes: EfFieldNode[], x: number, y: number): EfFieldNode | null => {
  let best: EfFieldNode | null = null;
  let bestDistSq = Number.POSITIVE_INFINITY;
  for (const node of nodes) {
    const dx = node.x - x;
    const dy = node.y - y;
    const distSq = dx * dx + dy * dy;
    if (distSq < bestDistSq) {
      bestDistSq = distSq;
      best = node;
    }
  }
  return best;
};

const ARROW_VECTORS: Record<string, [number, number]> = {
  ArrowRight: [1, 0],
  ArrowLeft: [-1, 0],
  ArrowDown: [0, 1],
  ArrowUp: [0, -1],
};

const findEfNeighborNode = (
  nodes: EfFieldNode[],
  current: EfFieldNode,
  key: string,
): EfFieldNode | null => {
  const vec = ARROW_VECTORS[key];
  if (!vec) return null;
  const [vx, vy] = vec;
  let best: EfFieldNode | null = null;
  let bestScore = Number.POSITIVE_INFINITY;

  for (const node of nodes) {
    if (node.key === current.key) continue;
    const dx = node.x - current.x;
    const dy = node.y - current.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 1) continue;
    const dot = (dx * vx + dy * vy) / dist;
    if (dot < 0.45) continue;
    const score = dist / dot;
    if (score < bestScore) {
      bestScore = score;
      best = node;
    }
  }
  return best;
};

const resolveEfInitialNode = (
  nodes: EfFieldNode[],
  initialGlyphId?: string,
  initialGroupId?: string,
): EfFieldNode | null => {
  if (initialGlyphId) {
    const byGlyph = nodes.find((node) => node.glyph.id === initialGlyphId);
    if (byGlyph) return byGlyph;
  }
  if (initialGroupId) {
    const byGroup = nodes.find((node) => node.group.id === initialGroupId);
    if (byGroup) return byGroup;
  }
  return nodes[0] ?? null;
};

const resolveEfConfig = (props: EmojiFieldProps) => {
  const base: Partial<EmojiFieldData> = props.data ?? {};
  return {
    groups: props.groups ?? base.groups ?? [],
    defaultDraft: props.defaultDraft ?? base.draft ?? "",
    initialGroupId: props.initialGroupId ?? base.initialGroupId,
    initialGlyphId: props.initialGlyphId ?? base.initialGlyphId,
    labels: { ...DEFAULT_EMOJI_FIELD_LABELS, ...props.labels },
  };
};

const insertEfAtCursor = (
  input: HTMLInputElement | null,
  current: string,
  char: string,
  useCaret: boolean,
): { next: string; caret: number } => {
  if (!useCaret || !input || input.selectionStart === null || input.selectionEnd === null) {
    return { next: `${current}${char}`, caret: current.length + char.length };
  }
  const start = input.selectionStart;
  const end = input.selectionEnd;
  return {
    next: `${current.slice(0, start)}${char}${current.slice(end)}`,
    caret: start + char.length,
  };
};

const pickEfDivProps = (props: EmojiFieldProps) => {
  const {
    data: _d,
    groups: _g,
    draft: _dr,
    defaultDraft: _dd,
    initialGroupId: _ig,
    initialGlyphId: _il,
    showSearch: _ss,
    showComposer: _sc,
    fieldHeight: _fh,
    disabled: _dis,
    readOnly: _ro,
    error: _err,
    labels: _lb,
    handleRef: _hr,
    onPick: _op,
    onCenterChange: _oc,
    onDraftChange: _od,
    onSend: _os,
    className: _cn,
    ...rest
  } = props;
  return rest;
};
const EfSearchBar = ({
  query,
  matchCount,
  disabled,
  labels,
  onQueryChange,
}: {
  query: string;
  matchCount: number | null;
  disabled: boolean;
  labels: EmojiFieldLabels;
  onQueryChange: (next: string) => void;
}) => (
  <div className="px-4 pt-4">
    <label className={EF_SEARCH_LABEL_CLASS}>
      <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      <input
        type="search"
        value={query}
        disabled={disabled}
        placeholder={labels.searchPlaceholder}
        aria-label={labels.searchPlaceholder}
        onChange={(event) => onQueryChange(event.target.value)}
        className={EF_SEARCH_INPUT_CLASS}
      />
      {matchCount !== null && (
        <span
          aria-live="polite"
          className="shrink-0 font-sans text-[13px] tabular-nums text-muted-foreground"
        >
          {matchCount === 0 ? labels.nothingFound : labels.foundCount(matchCount)}
        </span>
      )}
    </label>
  </div>
);

const useEfTabPill = (
  btnRefs: RefObject<Map<string, HTMLButtonElement>>,
  activeGroupId: string | null,
) => {
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);

  useLayoutEffect(() => {
    const update = () => {
      const btn = activeGroupId ? btnRefs.current.get(activeGroupId) : null;
      setPill(btn ? { left: btn.offsetLeft, width: btn.offsetWidth } : null);
    };
    const frame = requestAnimationFrame(update);
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", update);
    };
  }, [activeGroupId, btnRefs]);

  return pill;
};

const EfCategoryTabs = ({
  groups,
  activeGroupId,
  disabled,
  ariaLabel,
  onSelectGroup,
}: {
  groups: EmojiFieldGroup[];
  activeGroupId: string | null;
  disabled: boolean;
  ariaLabel: string;
  onSelectGroup: (groupId: string) => void;
}) => {
  const btnRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const pill = useEfTabPill(btnRefs, activeGroupId);

  return (
    <div role="tablist" aria-label={ariaLabel} className={EF_TAB_LIST_CLASS}>
      {pill && (
        <span
          aria-hidden="true"
          style={{ width: `${pill.width}px`, transform: `translateX(${pill.left}px)` }}
          className="pointer-events-none absolute top-0 bottom-0 left-0 rounded-full bg-muted transition-[transform,width] duration-(--ui-duration-normal) ease-(--ui-ease-out) motion-reduce:transition-none"
        />
      )}
      {groups.map((group) => {
        const selected = activeGroupId === group.id;
        return (
          <button
            key={group.id}
            ref={(node) => {
              if (node) btnRefs.current.set(group.id, node);
              else btnRefs.current.delete(group.id);
            }}
            type="button"
            role="tab"
            aria-selected={selected}
            disabled={disabled}
            onClick={() => onSelectGroup(group.id)}
            className={cn(EF_TAB_BASE_CLASS, selected ? EF_TAB_ACTIVE_CLASS : EF_TAB_IDLE_CLASS)}
          >
            {group.label}
          </button>
        );
      })}
    </div>
  );
};

const EfFooterMeta = ({ name, groupLabel }: { name?: string; groupLabel?: string }) => (
  <div
    data-slot="emoji-field-meta"
    aria-live="polite"
    className="flex min-h-9 items-center justify-center gap-2 px-4 pt-1 pb-3 text-[14px]"
  >
    <span key={`${name ?? ""}-${groupLabel ?? ""}`} className="matt-ef-meta inline-flex gap-2">
      {name && <span className="font-medium text-foreground">{name}</span>}
      {groupLabel && <span className="text-muted-foreground">{groupLabel}</span>}
    </span>
  </div>
);

interface EfComposerBarProps {
  draft: string;
  disabled: boolean;
  readOnly: boolean;
  labels: EmojiFieldLabels;
  onComposerNode: (node: HTMLInputElement | null) => void;
  onComposerInteract: () => void;
  onDraftChange: (next: string) => void;
  onSend: () => void;
}

const EfComposerBar = ({
  draft,
  disabled,
  readOnly,
  labels,
  onComposerNode,
  onComposerInteract,
  onDraftChange,
  onSend,
}: EfComposerBarProps) => (
  <div className="px-4 pb-4">
    <div className={EF_COMPOSER_SHELL_CLASS}>
      <input
        ref={onComposerNode}
        type="text"
        value={draft}
        disabled={disabled}
        readOnly={readOnly}
        placeholder={labels.messagePlaceholder}
        aria-label={labels.messageAriaLabel}
        onFocus={onComposerInteract}
        onClick={onComposerInteract}
        onChange={(event) => {
          onComposerInteract();
          onDraftChange(event.target.value);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.nativeEvent.isComposing) {
            event.preventDefault();
            onSend();
          }
        }}
        className={EF_COMPOSER_INPUT_CLASS}
      />
      <button
        type="button"
        data-slot="emoji-field-send"
        disabled={disabled || readOnly || draft.trim().length === 0}
        onClick={onSend}
        className={EF_SEND_BTN_CLASS}
      >
        {labels.send}
      </button>
    </div>
  </div>
);

const EfFlightLayer = ({ flights }: { flights: EfFlightItem[] }) => {
  if (flights.length === 0) return null;
  return (
    <div
      data-slot="emoji-field-flights"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
    >
      {flights.map((item) => {
        const style = {
          "--ef-sx": `${item.sx}px`,
          "--ef-sy": `${item.sy}px`,
          "--ef-mx": `${item.mx}px`,
          "--ef-my": `${item.my}px`,
          "--ef-ex": `${item.ex}px`,
          "--ef-ey": `${item.ey}px`,
        } as CSSProperties;
        return (
          <span
            key={item.id}
            style={style}
            className="matt-ef-flyer absolute top-0 left-0 inline-flex size-6 items-center justify-center text-[18px] leading-none text-foreground"
          >
            {item.char}
          </span>
        );
      })}
    </div>
  );
};
interface EfCameraState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetX: number | null;
  targetY: number | null;
  dragging: boolean;
}

interface EfPointerDragInput {
  disabled: boolean;
  camRef: RefObject<EfCameraState>;
  projectedRef: RefObject<EfProjectedNode[]>;
  hoverKeyRef: RefObject<string | null>;
  renderFrame: () => void;
  startLoop: () => void;
  panToNode: (node: EfFieldNode, immediate?: boolean) => void;
  onTapNode: (node: EfFieldNode, sx: number, sy: number) => void;
}

interface EfDragTracker {
  lastX: number;
  lastY: number;
  lastTime: number;
  moved: number;
}

const applyDragDelta = (
  cam: EfCameraState,
  tracker: EfDragTracker,
  clientX: number,
  clientY: number,
) => {
  const now = performance.now();
  const dt = Math.max(4, now - tracker.lastTime) / 16.667;
  const dx = clientX - tracker.lastX;
  const dy = clientY - tracker.lastY;
  tracker.lastX = clientX;
  tracker.lastY = clientY;
  tracker.lastTime = now;
  tracker.moved += Math.hypot(dx, dy);
  cam.x -= dx;
  cam.y -= dy;
  cam.vx = cam.vx * 0.35 + (-dx / dt) * 0.65;
  cam.vy = cam.vy * 0.35 + (-dy / dt) * 0.65;
};

const useEfDragStartAndMove = (
  input: EfPointerDragInput,
  dragRef: RefObject<EfDragTracker>,
  setDragging: (v: boolean) => void,
) => {
  const { disabled, camRef, projectedRef, hoverKeyRef, renderFrame, startLoop } = input;

  const onPointerDown = useCallback(
    (event: PointerEvent<HTMLCanvasElement>) => {
      if (disabled) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      camRef.current.dragging = true;
      camRef.current.targetX = null;
      camRef.current.targetY = null;
      camRef.current.vx = 0;
      camRef.current.vy = 0;
      hoverKeyRef.current = null;
      dragRef.current = {
        lastX: event.clientX,
        lastY: event.clientY,
        lastTime: performance.now(),
        moved: 0,
      };
      setDragging(true);
      startLoop();
    },
    [camRef, disabled, dragRef, hoverKeyRef, setDragging, startLoop],
  );

  const onPointerMove = useCallback(
    (event: PointerEvent<HTMLCanvasElement>) => {
      if (camRef.current.dragging) {
        applyDragDelta(camRef.current, dragRef.current, event.clientX, event.clientY);
        return;
      }
      if (disabled) return;
      const rect = event.currentTarget.getBoundingClientRect();
      const hit = hitTestEfNode(
        projectedRef.current,
        event.clientX - rect.left,
        event.clientY - rect.top,
      );
      const nextHover = hit ? hit.node.key : null;
      if (nextHover !== hoverKeyRef.current) {
        hoverKeyRef.current = nextHover;
        renderFrame();
      }
    },
    [camRef, disabled, dragRef, hoverKeyRef, projectedRef, renderFrame],
  );

  return { onPointerDown, onPointerMove };
};

const useEfPointerDrag = (input: EfPointerDragInput) => {
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef<EfDragTracker>({ lastX: 0, lastY: 0, lastTime: 0, moved: 0 });
  const { onPointerDown, onPointerMove } = useEfDragStartAndMove(input, dragRef, setDragging);
  const { camRef, hoverKeyRef, onTapNode, panToNode, projectedRef, renderFrame, startLoop } = input;

  const onPointerUp = useCallback(
    (event: PointerEvent<HTMLCanvasElement>) => {
      if (!camRef.current.dragging) return;
      camRef.current.dragging = false;
      setDragging(false);
      if (dragRef.current.moved < 6) {
        const rect = event.currentTarget.getBoundingClientRect();
        const hit = hitTestEfNode(
          projectedRef.current,
          event.clientX - rect.left,
          event.clientY - rect.top,
        );
        if (hit) {
          panToNode(hit.node);
          onTapNode(hit.node, hit.sx, hit.sy);
          return;
        }
      }
      startLoop();
    },
    [camRef, onTapNode, panToNode, projectedRef, startLoop],
  );

  const onPointerLeave = useCallback(() => {
    if (hoverKeyRef.current !== null) {
      hoverKeyRef.current = null;
      renderFrame();
    }
  }, [hoverKeyRef, renderFrame]);

  return { dragging, onPointerDown, onPointerMove, onPointerUp, onPointerLeave };
};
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
