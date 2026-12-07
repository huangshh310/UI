/**
 * matt-collapsible：SSR-first 渐进披露容器。
 * 服务端可直接渲染 data-trigger/data-panel；升级时接管这些节点而不是重建。
 */
import { emitChange, SafeHTMLElement } from "../utils/dom.js";
import {
  adoptDisclosureParts,
  ensureDisclosureRelationships,
  migrateLegacyDisclosure,
  setDisclosureOpen,
  syncDisclosure,
  type DisclosureParts,
} from "../utils/disclosure.js";

export class MattCollapsible extends SafeHTMLElement {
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
    ensureDisclosureRelationships(this.parts, "matt-collapsible");
    this.sync();
  }

  attributeChangedCallback(): void {
    this.sync();
  }

  private sync(): void {
    syncDisclosure(this, this.parts);
  }

  private toggle(): void {
    if (this.hasAttribute("disabled")) return;
    const open = !this.hasAttribute("open");
    setDisclosureOpen(this, open);
    emitChange(this, { open });
  }
}
