/**
 * EmojiField 交互动作与命令式句柄 Hook：搜索过滤、分组跳转、方向键导航与发送。
 */
import { type KeyboardEvent, type RefObject, useCallback, useImperativeHandle } from "react";
import type { useEfPhysics } from "./emoji-field.hooks.js";
import {
  buildEfSearchNodes,
  type EfFieldNode,
  findEfNeighborNode,
  type resolveEfConfig,
} from "./emoji-field.model.js";
import type { EmojiFieldProps } from "./emoji-field.types.js";

export interface EfActionsInput {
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

export const useEfAllHandlers = (input: EfActionsInput) => {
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
