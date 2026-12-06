/**
 * matt-accordion-item：SSR-first 折叠面板条目。
 * 服务端可直接渲染 data-trigger/data-panel；升级时接管这些节点，旧 slot markup 只在客户端迁移。
 */
import {
  adoptDisclosureParts,
  ensureDisclosureRelationships,
  migrateLegacyDisclosure,
  setDisclosureOpen,
  syncDisclosure,
  type DisclosureParts,
} from "../utils/disclosure.js";

export class MattAccordionItem extends HTMLElement {
  static observedAttributes = ["disabled", "open"];

  private parts: DisclosureParts = {};

  connectedCallback(): void {
    migrateLegacyDisclosure(this);
    const parts = adoptDisclosureParts(this);
    if (this.parts.button !== parts.button && parts.button) {
      parts.button.type = "button";
      parts.button.addEventListener("click", () => this.toggle());
    }
    this.parts = parts;
    ensureDisclosureRelationships(this.parts, "matt-accordion");
    this.sync();
  }

  attributeChangedCallback(): void {
    this.sync();
  }

  /** 把焦点交给 light DOM 中的真实触发按钮 */
  focusControl(): void {
    this.parts.button?.focus();
  }

  private sync(): void {
    syncDisclosure(this, this.parts);
  }

  private toggle(): void {
    if (this.hasAttribute("disabled")) return;
    const open = !this.hasAttribute("open");
    setDisclosureOpen(this, open);
    this.dispatchEvent(
      new CustomEvent("change", {
        bubbles: true,
        detail: { open, value: this.getAttribute("value") ?? "" },
      }),
    );
  }
}
