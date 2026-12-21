/**
 * EmojiField 主控制器 Hook：聚合 DOM 引用、数据投影、草稿状态与物理引擎。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useEfAllHandlers } from "./emoji-field.actions.js";
import { useEfFlights } from "./emoji-field.flight.js";
import { useEfPhysics } from "./emoji-field.hooks.js";
import {
  buildEfFieldNodes,
  buildEfSearchNodes,
  type EfFieldNode,
  insertEfAtCursor,
  resolveEfConfig,
  resolveEfInitialNode,
} from "./emoji-field.model.js";
import type { EmojiFieldProps } from "./emoji-field.types.js";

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

export const useEmojiFieldController = (allProps: EmojiFieldProps) => {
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
