/**
 * matt-accordion：协调多个 accordion-item 的单开/多开状态与触发器键盘漫游。
 */
import { SafeHTMLElement } from "../utils/dom.js";
import { MattAccordionItem } from "./accordion-item.js";

export class MattAccordion extends SafeHTMLElement {
  private observer?: MutationObserver;
  private syncQueued = false;

  connectedCallback(): void {
    this.addEventListener("change", this.onItemChange);
    this.addEventListener("keydown", this.onKeydown);
    this.observer ??= new MutationObserver(() => this.scheduleSyncSingleOpen());
    this.observer.observe(this, {
      attributes: true,
      attributeFilter: ["multiple", "open"],
      childList: true,
      subtree: true,
    });
    this.syncSingleOpen();
    this.scheduleSyncSingleOpen();
  }

  disconnectedCallback(): void {
    this.removeEventListener("change", this.onItemChange);
    this.removeEventListener("keydown", this.onKeydown);
    this.observer?.disconnect();
    this.observer = undefined;
  }

  private items(): MattAccordionItem[] {
    return [...this.querySelectorAll("matt-accordion-item")].filter(
      (item): item is MattAccordionItem =>
        item instanceof MattAccordionItem && item.closest("matt-accordion") === this,
    );
  }

  private eventTriggerItem(event: KeyboardEvent): MattAccordionItem | undefined {
    const target = event.target instanceof Element ? event.target : null;
    const trigger = target?.closest("[data-trigger]");
    if (!trigger) return undefined;
    const item = trigger.parentElement;
    if (!(item instanceof MattAccordionItem) || item.closest("matt-accordion") !== this) {
      return undefined;
    }
    return item;
  }

  private readonly onKeydown = (event: KeyboardEvent): void => {
    const keys = ["ArrowDown", "ArrowUp", "Home", "End"];
    if (!keys.includes(event.key)) return;
    const current = this.eventTriggerItem(event);
    if (!current) return;
    const enabled = this.items().filter((item) => !item.hasAttribute("disabled"));
    const index = enabled.indexOf(current);
    if (index < 0 || enabled.length === 0) return;
    event.preventDefault();
    let nextIndex = index;
    if (event.key === "ArrowDown") nextIndex = (index + 1) % enabled.length;
    if (event.key === "ArrowUp") nextIndex = (index - 1 + enabled.length) % enabled.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = enabled.length - 1;
    enabled[nextIndex]?.focusControl();
  };

  private scheduleSyncSingleOpen(): void {
    if (this.syncQueued) return;
    this.syncQueued = true;
    queueMicrotask(() => {
      this.syncQueued = false;
      if (this.isConnected) this.syncSingleOpen();
    });
  }

  /** 单开模式只保留 DOM 顺序中的第一个 open 条目；multiple 模式不干预 */
  private syncSingleOpen(): void {
    if (this.hasAttribute("multiple")) return;
    const [, ...extraOpenItems] = this.items().filter((item) => item.hasAttribute("open"));
    for (const item of extraOpenItems) item.removeAttribute("open");
  }

  private readonly onItemChange = (event: Event): void => {
    if (this.hasAttribute("multiple")) return;
    const item = event.target;
    if (!(item instanceof MattAccordionItem) || item.closest("matt-accordion") !== this) return;
    if (!item.hasAttribute("open")) return;
    for (const other of this.items()) {
      if (other !== item) other.removeAttribute("open");
    }
  };
}
