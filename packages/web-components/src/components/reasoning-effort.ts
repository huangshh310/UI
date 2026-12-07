/**
 * matt-reasoning-effort：SSR-first 跨框架推理深度选择器行为内核。
 * 优先接管服务端已渲染的 light DOM 结构；空宿主按 variant 生成 11 种形态并支持表单提交与 60fps 动效。
 */
import { emitChange, SafeHTMLElement, upgradeProperties } from "../utils/dom.js";
import { bindFormReset, syncHiddenFormInput } from "../utils/form-control.js";
import { OverlayController } from "../utils/overlay-controller.js";
import {
  DEFAULT_REASONING_OPTIONS,
  dialPosFromPointer,
  escapeHtml,
  normalizeLevel,
  normalizeVariant,
  orbitIndexFromPointer,
  type ReasoningEffortLevel,
  type ReasoningEffortOption,
  type ReasoningEffortVariant,
} from "./reasoning-effort-data.js";
import { EffortMotionController } from "./reasoning-effort-motion.js";
import { renderReasoningEffortMarkup } from "./reasoning-effort-render-creative.js";
import {
  syncAccentChrome,
  syncEffortControls,
  syncReadouts,
  syncSignalBars,
} from "./reasoning-effort-sync.js";

const REBUILD_ATTRS = new Set(["variant", "show-meta", "model-label", "budget-label"]);

export class MattReasoningEffort extends SafeHTMLElement {
  static observedAttributes = [
    "value",
    "variant",
    "model-label",
    "budget-label",
    "show-meta",
    "disabled",
    "label",
    "name",
  ];

  private optionList: ReasoningEffortOption[] = DEFAULT_REASONING_OPTIONS;
  private initialized = false;
  private adoptedSsr = false;
  private renderedVariant: ReasoningEffortVariant | null = null;
  private popoverOpen = false;
  private dragMode: "dial" | "scrub" | null = null;
  private initialValue: ReasoningEffortLevel | null = null;
  private unbindReset?: () => void;
  private readonly overlay = new OverlayController(this, () => this.setPopoverOpen(false));
  private readonly motion = new EffortMotionController(this);

  get value(): ReasoningEffortLevel {
    return normalizeLevel(this.getAttribute("value"));
  }
  set value(next: ReasoningEffortLevel) {
    this.setAttribute("value", next);
  }
  get variant(): ReasoningEffortVariant {
    return normalizeVariant(this.getAttribute("variant"));
  }
  set variant(next: ReasoningEffortVariant) {
    this.setAttribute("variant", next);
  }
  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }
  set disabled(next: boolean) {
    if (next) this.setAttribute("disabled", "");
    else this.removeAttribute("disabled");
  }
  get options(): ReasoningEffortOption[] {
    return this.optionList;
  }
  set options(next: ReasoningEffortOption[]) {
    if (next.length === 0) return;
    this.optionList = next;
    this.rebuildIfGenerated();
    this.sync(true);
  }

  connectedCallback(): void {
    upgradeProperties(this, ["value", "variant", "disabled", "options"]);
    if (!this.initialized) {
      this.addEventListener("click", this.handleClick);
      this.addEventListener("input", this.handleRangeInput);
      this.addEventListener("pointerdown", this.handlePointerDown);
      this.addEventListener("pointermove", this.handlePointerMove);
      this.addEventListener("pointerup", this.stopPointerDrag);
      this.addEventListener("pointercancel", this.stopPointerDrag);
      this.initialized = true;
    }
    if (this.initialValue === null) this.initialValue = this.value;
    this.unbindReset?.();
    this.unbindReset = bindFormReset(this, () => {
      if (this.initialValue) this.setAttribute("value", this.initialValue);
      this.sync(true);
    });
    this.adoptOrBuild();
    this.sync(true);
  }

  disconnectedCallback(): void {
    this.dragMode = null;
    this.popoverOpen = false;
    this.unbindReset?.();
    this.unbindReset = undefined;
    this.overlay.stop();
    this.motion.stop();
  }

  attributeChangedCallback(name: string): void {
    if (!this.isConnected || !this.initialized) return;
    if (REBUILD_ATTRS.has(name)) this.rebuildIfGenerated();
    this.sync(name === "variant");
  }

  private adoptOrBuild(): void {
    const existing = this.querySelector(":scope > fieldset");
    if (existing && !existing.hasAttribute("data-client-generated")) {
      this.adoptedSsr = true;
      return;
    }
    this.adoptedSsr = false;
    if (!existing) this.renderClientMarkup();
  }

  private rebuildIfGenerated(): void {
    if (!this.adoptedSsr) this.renderClientMarkup();
  }

  private renderClientMarkup(): void {
    const variant = this.variant;
    const current = this.value;
    const activeIdx = Math.max(
      0,
      this.optionList.findIndex((o) => o.value === current),
    );
    const ctx = {
      current,
      activeIdx,
      options: this.optionList,
      modelLabel: this.getAttribute("model-label") ?? "4.7",
      budgetLabel: this.getAttribute("budget-label") ?? "思考预算",
      showMeta: this.hasAttribute("show-meta"),
      disabled: this.disabled,
    };
    this.renderedVariant = variant;
    const label = escapeHtml(this.getAttribute("label") ?? "推理深度");
    this.innerHTML = `<fieldset data-slot="reasoning-effort" data-client-generated data-variant="${variant}" data-value="${current}" aria-label="${label}">${renderReasoningEffortMarkup(variant, ctx)}</fieldset>`;
  }

  private select(next: ReasoningEffortLevel): void {
    if (this.disabled) return;
    if (next !== this.value) {
      this.setAttribute("value", next);
      emitChange(this, { value: next });
    }
    this.sync(false);
  }

  private setPopoverOpen(open: boolean): void {
    this.popoverOpen = open;
    const popup = this.querySelector<HTMLElement>("[data-popup]");
    const trigger = this.querySelector<HTMLButtonElement>("[data-trigger]");
    if (popup) popup.hidden = !open;
    if (trigger) trigger.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) this.overlay.start();
    else this.overlay.stop();
  }

  private readonly handleClick = (event: Event): void => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target || this.disabled) return;
    const optionBtn = target.closest<HTMLElement>("[data-option]");
    if (optionBtn?.dataset.option) {
      this.select(normalizeLevel(optionBtn.dataset.option));
      if (this.popoverOpen) this.setPopoverOpen(false);
      return;
    }
    if (target.closest("[data-cycle]")) {
      const idx = Math.max(
        0,
        this.optionList.findIndex((o) => o.value === this.value),
      );
      const next = this.optionList[(idx + 1) % this.optionList.length];
      if (next) this.select(next.value);
      return;
    }
    if (target.closest("[data-trigger]")) this.setPopoverOpen(!this.popoverOpen);
  };

  private readonly handleRangeInput = (event: Event): void => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || input.type !== "range" || this.disabled) return;
    const next = this.optionList[Number(input.value)]?.value;
    if (next) this.select(next);
  };

  private readonly handlePointerDown = (event: PointerEvent): void => {
    const target = event.target instanceof Element ? event.target : null;
    if (this.disabled || !target) return;
    const wheel = target.closest<HTMLElement>("[data-dial-wheel]");
    if (wheel) {
      this.dragMode = "dial";
      wheel.setPointerCapture?.(event.pointerId);
      this.pickDial(wheel, event);
      return;
    }
    const scrub = target.closest<HTMLElement>("[data-scrub-strip]");
    if (scrub) {
      this.dragMode = "scrub";
      scrub.setPointerCapture?.(event.pointerId);
      this.pickScrub(scrub, event);
      return;
    }
    const orbitCanvas = target.closest<HTMLCanvasElement>("[data-orbit-canvas]");
    if (orbitCanvas) this.pickOrbit(orbitCanvas, event);
  };

  private pickOrbit(canvas: HTMLCanvasElement, event: PointerEvent): void {
    const idx = orbitIndexFromPointer(
      canvas.getBoundingClientRect(),
      event.clientX,
      event.clientY,
      this.optionList.length,
    );
    const next = this.optionList[idx]?.value;
    if (next) this.select(next);
  }

  private readonly handlePointerMove = (event: PointerEvent): void => {
    if (!this.dragMode || this.disabled) return;
    const sel = this.dragMode === "dial" ? "[data-dial-wheel]" : "[data-scrub-strip]";
    const node = this.querySelector<HTMLElement>(sel);
    if (!node) return;
    if (this.dragMode === "dial") this.pickDial(node, event);
    else this.pickScrub(node, event);
  };

  private readonly stopPointerDrag = (): void => {
    this.dragMode = null;
    this.motion.setDrag(null);
  };

  private pickDial(wheel: HTMLElement, event: PointerEvent): void {
    const pos = dialPosFromPointer(
      wheel.getBoundingClientRect(),
      event.clientX,
      event.clientY,
      this.optionList.length,
    );
    this.motion.setDrag(pos);
    const next = this.optionList[Math.round(pos)]?.value;
    if (next) this.select(next);
  }

  private pickScrub(strip: HTMLElement, event: PointerEvent): void {
    const rect = strip.getBoundingClientRect();
    const ratio = Math.min(
      0.999,
      Math.max(0, (event.clientX - rect.left) / Math.max(1, rect.width)),
    );
    const next = this.optionList[Math.floor(ratio * this.optionList.length)]?.value;
    if (next) this.select(next);
  }

  private sync(immediate: boolean): void {
    if (this.disabled) {
      this.dragMode = null;
      this.motion.setDrag(null);
      if (this.popoverOpen) this.setPopoverOpen(false);
    }
    const variant = this.variant;
    if (!this.adoptedSsr && this.renderedVariant !== variant) this.renderClientMarkup();
    const current = this.value;
    const activeIdx = Math.max(
      0,
      this.optionList.findIndex((o) => o.value === current),
    );
    const opt = this.optionList[activeIdx] ?? this.optionList[0]!;
    const ratio = this.optionList.length <= 1 ? 0 : activeIdx / (this.optionList.length - 1);
    this.style.setProperty("--matt-effort-ratio", String(ratio));
    this.dataset.value = current;
    this.dataset.variant = variant;
    const fieldset = this.querySelector("fieldset");
    if (fieldset) {
      fieldset.dataset.value = current;
      fieldset.dataset.variant = variant;
      fieldset.setAttribute("aria-label", this.getAttribute("label") ?? "推理深度");
    }
    syncEffortControls(this, this.optionList, current, activeIdx, opt, this.disabled);
    syncSignalBars(this, opt.bars);
    syncAccentChrome(this, activeIdx, this.optionList.length);
    syncReadouts(this, opt, activeIdx, this.optionList.length, variant);
    syncHiddenFormInput(this, current);
    this.motion.update(variant, activeIdx, this.optionList.length, immediate);
  }
}
