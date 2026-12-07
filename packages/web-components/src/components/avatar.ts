/**
 * matt-avatar：SSR-first 的跨框架头像。
 * fallback 文本可由服务端直接渲染；图片加载成功后才隐藏 fallback，失败时保留身份可识别性。
 */

import { SafeHTMLElement } from "../utils/dom.js";

const initialsOf = (name: string): string =>
  name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "?";

export class MattAvatar extends SafeHTMLElement {
  static observedAttributes = ["name", "src"];

  private image?: HTMLImageElement;
  private fallback?: HTMLSpanElement;

  connectedCallback(): void {
    this.ensureStructure();
    this.sync();
  }

  attributeChangedCallback(): void {
    this.sync();
  }

  private ensureStructure(): void {
    const image = this.querySelector("img");
    if (image instanceof HTMLImageElement) {
      this.attachImage(image);
    }
    const fallback = this.querySelector("[data-fallback]");
    if (fallback instanceof HTMLSpanElement) this.fallback = fallback;
    if (!this.fallback) {
      this.fallback = document.createElement("span");
      this.fallback.setAttribute("data-fallback", "");
      this.append(this.fallback);
    }
    if (!this.image && this.hasAttribute("src")) {
      const created = document.createElement("img");
      this.attachImage(created);
      this.append(created);
    }
  }

  private attachImage(image: HTMLImageElement): void {
    if (this.image === image) return;
    this.image = image;
    image.addEventListener("load", () => {
      image.hidden = false;
      if (this.fallback) this.fallback.hidden = true;
    });
    image.addEventListener("error", () => this.showFallback());
  }

  private sync(): void {
    if (!this.fallback) return;
    const name = this.getAttribute("name") ?? "用户";
    this.setAttribute("role", "img");
    this.setAttribute("aria-label", name);
    this.fallback.textContent = initialsOf(name);
    const src = this.getAttribute("src");
    if (!this.image && src) {
      const created = document.createElement("img");
      this.attachImage(created);
      this.append(created);
    }
    if (!this.image) return;
    this.image.alt = name;
    if (!src) {
      this.image.removeAttribute("src");
      this.showFallback();
      return;
    }
    if (this.image.getAttribute("src") !== src) {
      this.showFallback();
      this.image.setAttribute("src", src);
    }
  }

  private showFallback(): void {
    if (this.image) this.image.hidden = true;
    if (this.fallback) this.fallback.hidden = false;
  }
}
