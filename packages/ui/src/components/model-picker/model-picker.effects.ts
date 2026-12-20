"use client";

import { type RefObject, useEffect, useState } from "react";

export interface PickerRefs {
  rootRef: RefObject<HTMLDivElement | null>;
  triggerRef: RefObject<HTMLButtonElement | null>;
  listboxRef: RefObject<HTMLDivElement | null>;
}

export function usePickerDismissEffects(
  open: boolean,
  setOpen: (next: boolean) => void,
  focusListOnOpenRef: RefObject<boolean>,
  refs: PickerRefs,
) {
  useEffect(() => {
    if (!open || !focusListOnOpenRef.current) return;
    focusListOnOpenRef.current = false;
    refs.listboxRef.current?.focus();
  }, [focusListOnOpenRef, open, refs.listboxRef]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const root = refs.rootRef.current;
      if (root && !root.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setOpen(false);
      refs.triggerRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, refs.rootRef, refs.triggerRef, setOpen]);
}

export function useViewportClampShift(panelRef: RefObject<HTMLDivElement | null>, open: boolean) {
  const [shiftX, setShiftX] = useState(0);

  useEffect(() => {
    if (!open) return;
    const update = () => {
      const el = panelRef.current;
      if (!el) return;
      const prevTransform = el.style.transform;
      el.style.transform = "none";
      const rect = el.getBoundingClientRect();
      el.style.transform = prevTransform;
      if (rect.width === 0) return;
      const pad = 12;
      const vw = window.innerWidth;
      if (rect.left < pad) setShiftX(Math.ceil(pad - rect.left));
      else if (rect.right > vw - pad) setShiftX(Math.floor(vw - pad - rect.right));
      else setShiftX(0);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [open, panelRef]);

  return shiftX;
}
