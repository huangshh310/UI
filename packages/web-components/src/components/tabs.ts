/** matt-tabs：统一拥有页签选中值、键盘漫游与面板联动（支持多实例隔离与动态子节点）。 */
import { emitChange, SafeHTMLElement, upgradeProperties } from "../utils/dom.js";
import { MattTab } from "./tab.js";
import { MattTabPanel } from "./tab-panel.js";

let nextTabsId = 0;

export class MattTabs extends SafeHTMLElement {
  static observedAttributes = ["value"];
  private initialized = false;
  private syncQueued = false;
  private observer?: MutationObserver;
  private readonly instanceId = `matt-tabs-${++nextTabsId}`;

  connectedCallback(): void {
    upgradeProperties(this, ["value"]);
    if (!this.initialized) {
      this.addEventListener("matt-tab-select", (event) => {
        const target = event.target as HTMLElement | null;
        if (target?.closest("matt-tabs") !== this) return;
        this.select((event as CustomEvent<{ value: string }>).detail.value);
      });
      this.addEventListener("matt-tab-navigate", (event) => {
        const target = event.target as HTMLElement | null;
        if (target?.closest("matt-tabs") !== this) return;
        const detail = (event as CustomEvent<{ key: string; value: string }>).detail;
        this.navigate(detail.value, detail.key);
      });
      this.initialized = true;
    }
    this.observer ??= new MutationObserver(() => this.scheduleSync());
    this.observer.observe(this, { childList: true, subtree: true });
    this.scheduleSync();
  }

  disconnectedCallback(): void {
    this.observer?.disconnect();
    this.observer = undefined;
  }

  attributeChangedCallback(): void {
    this.scheduleSync();
  }

  get value(): string {
    return this.getAttribute("value") ?? "";
  }

  set value(value: string) {
    this.setAttribute("value", String(value ?? ""));
  }

  private tabs(): MattTab[] {
    return [...this.querySelectorAll("matt-tab")].filter(
      (tab): tab is MattTab => tab instanceof MattTab && tab.closest("matt-tabs") === this,
    );
  }

  private panels(): MattTabPanel[] {
    return [...this.querySelectorAll("matt-tab-panel")].filter(
      (panel): panel is MattTabPanel =>
        panel instanceof MattTabPanel && panel.closest("matt-tabs") === this,
    );
  }

  private scheduleSync(): void {
    if (this.syncQueued) return;
    this.syncQueued = true;
    queueMicrotask(() => {
      this.syncQueued = false;
      if (this.isConnected) this.sync();
    });
  }

  private select(value: string): void {
    const tab = this.tabs().find((item) => item.value === value);
    if (!tab || tab.hasAttribute("disabled") || this.value === value) return;
    this.value = value;
    this.sync();
    emitChange(this, { value });
  }

  private navigate(currentValue: string, key: string): void {
    const enabled = this.tabs().filter((tab) => !tab.hasAttribute("disabled"));
    if (!enabled.length) return;
    const current = Math.max(
      0,
      enabled.findIndex((tab) => tab.value === currentValue),
    );
    let index = current;
    if (key === "ArrowRight" || key === "ArrowDown") index = (current + 1) % enabled.length;
    if (key === "ArrowLeft" || key === "ArrowUp")
      index = (current - 1 + enabled.length) % enabled.length;
    if (key === "Home") index = 0;
    if (key === "End") index = enabled.length - 1;
    const next = enabled[index];
    if (!next) return;
    next.focusControl();
    this.select(next.value);
  }

  private syncPanelRelationship(panel: MattTabPanel, tabs: MattTab[]): void {
    const owner = tabs.find((tab) => tab.value === panel.value);
    const control = owner?.control;
    if (!control) return;
    const suffix = panel.value || String(tabs.indexOf(owner));
    if (!control.id) control.id = `${this.instanceId}-tab-${suffix}`;
    if (!panel.id) panel.id = `${this.instanceId}-panel-${suffix}`;
    control.setAttribute("aria-controls", panel.id);
    panel.setAttribute("aria-labelledby", control.id);
  }

  private sync(): void {
    const tabs = this.tabs();
    const selected = tabs.find((tab) => tab.value === this.value) ?? tabs[0];
    const activeValue = selected?.value ?? "";
    for (const tab of tabs) {
      const active = tab === selected;
      if (active) tab.setAttribute("selected", "");
      else tab.removeAttribute("selected");
      tab.setControlTabIndex(active ? 0 : -1);
    }
    for (const panel of this.panels()) {
      this.syncPanelRelationship(panel, tabs);
      if (panel.value === activeValue) panel.removeAttribute("hidden");
      else panel.setAttribute("hidden", "");
    }
  }
}
