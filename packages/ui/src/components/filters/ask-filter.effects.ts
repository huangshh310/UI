/**
 * AskFilter 的副作用与异步提交辅助 Hook：键盘快捷键与 Abortable 解析请求。
 */
import { type RefObject, useCallback, useEffect } from "react";
import type { AskFilterClause, AskFilterReader } from "./ask-filter.types.js";

export interface AfOpenMenuState {
  clauseId: string;
  anchor: HTMLElement | null;
}

export const useAfDisambiguationKeys = (
  unsureClause: AskFilterClause | null,
  isInteractive: boolean,
  choose: (clauseId: string, readingIndex: number) => void,
) => {
  useEffect(() => {
    if (!unsureClause || !isInteractive) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const activeEl = document.activeElement;
      if (activeEl instanceof HTMLInputElement || activeEl instanceof HTMLTextAreaElement) return;
      if (event.key < "1" || event.key > "9") return;
      const idx = Number(event.key) - 1;
      if (idx < unsureClause.readings.length) {
        event.preventDefault();
        choose(unsureClause.id, idx);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [choose, isInteractive, unsureClause]);
};

export const useAfEscapeShortcut = ({
  openMenu,
  closeMenu,
  hasSubmitted,
  queryRef,
  rootRef,
  inputRef,
  clear,
}: {
  openMenu: AfOpenMenuState | null;
  closeMenu: () => void;
  hasSubmitted: boolean;
  queryRef: RefObject<string>;
  rootRef: RefObject<HTMLDivElement | null>;
  inputRef: RefObject<HTMLInputElement | null>;
  clear: () => void;
}) => {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (openMenu) {
        event.preventDefault();
        closeMenu();
        return;
      }
      const activeEl = document.activeElement;
      const inRoot = Boolean(activeEl && rootRef.current?.contains(activeEl));
      if (inRoot && (queryRef.current || hasSubmitted)) {
        event.preventDefault();
        clear();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [clear, closeMenu, hasSubmitted, inputRef, openMenu, queryRef, rootRef]);
};

const formatAfError = (caught: unknown, fallback: string): string =>
  caught instanceof Error && caught.message ? caught.message : fallback;

export interface AfSubmitHandlers {
  onQuerySync: (text: string) => void;
  onStart: () => void;
  onSuccess: (rawText: string, clauses: AskFilterClause[]) => void;
  onFailure: (message: string) => void;
  onFinish: () => void;
}

const runAfReadRequest = async ({
  read,
  rawText,
  targetText,
  controller,
  abortRef,
  errorFallback,
  handlers,
}: {
  read: AskFilterReader;
  rawText: string;
  targetText: string;
  controller: AbortController;
  abortRef: RefObject<AbortController | null>;
  errorFallback: string;
  handlers: AfSubmitHandlers;
}) => {
  try {
    const nextClauses = await read(targetText, controller.signal);
    if (!controller.signal.aborted) handlers.onSuccess(rawText, nextClauses);
  } catch (caught) {
    if (!controller.signal.aborted) handlers.onFailure(formatAfError(caught, errorFallback));
  } finally {
    if (abortRef.current === controller) {
      abortRef.current = null;
      handlers.onFinish();
    }
  }
};

export const useAfSubmitAction = ({
  read,
  isInteractive,
  errorFallback,
  queryRef,
  abortRef,
  handlers,
}: {
  read?: AskFilterReader;
  isInteractive: boolean;
  errorFallback: string;
  queryRef: RefObject<string>;
  abortRef: RefObject<AbortController | null>;
  handlers: AfSubmitHandlers;
}) =>
  useCallback(
    async (overrideText?: string) => {
      if (!isInteractive || !read) return;
      const rawText = overrideText ?? queryRef.current;
      if (overrideText !== undefined) handlers.onQuerySync(overrideText);
      const targetText = rawText.trim();
      if (!targetText) return;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      handlers.onStart();
      await runAfReadRequest({
        read,
        rawText,
        targetText,
        controller,
        abortRef,
        errorFallback,
        handlers,
      });
    },
    [abortRef, errorFallback, handlers, isInteractive, queryRef, read],
  );
