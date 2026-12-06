/**
 * matt-avatar：跨框架头像元素。
 * 图片未提供或加载失败时保留姓名缩写回退，避免身份对象完全消失。
 */
const styles = `
  :host {
    display: inline-flex;
    inline-size: 40px;
    block-size: 40px;
    vertical-align: middle;
  }
  .avatar {
    align-items: center;
    background: var(--matt-secondary, #e7e5e4);
    border: 1px solid var(--matt-border, #d4d4d4);
    border-radius: 999px;
    color: var(--matt-secondary-foreground, #1c1917);
    display: inline-flex;
    font: 600 13px/1 system-ui, sans-serif;
    inline-size: 100%;
    block-size: 100%;
    justify-content: center;
    overflow: hidden;
  }
  img {
    display: block;
    inline-size: 100%;
    block-size: 100%;
    object-fit: cover;
  }
  [hidden] {
    display: none !important;
  }
`;

const initialsOf = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "?";

export class MattAvatar extends HTMLElement {
  static observedAttributes = ["name", "src"];

  private image?: HTMLImageElement;
  private fallback?: HTMLSpanElement;

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback(): void {
    this.render();
  }

  attributeChangedCallback(): void {
    this.sync();
  }

  private render(): void {
    if (!this.shadowRoot || this.fallback) return;
    this.shadowRoot.innerHTML = `
      <style>${styles}</style>
      <span class="avatar" part="avatar" role="img">
        <span part="fallback"></span>
        <img part="image" hidden />
      </span>
    `;
    this.image = this.shadowRoot.querySelector("img") ?? undefined;
    this.fallback = this.shadowRoot.querySelector('[part="fallback"]') ?? undefined;
    this.image?.addEventListener("load", () => {
      if (!this.image || !this.fallback) return;
      this.image.hidden = false;
      this.fallback.hidden = true;
    });
    this.image?.addEventListener("error", () => this.showFallback());
    this.sync();
  }

  private sync(): void {
    if (!this.image || !this.fallback) return;
    const name = this.getAttribute("name") ?? "用户";
    this.shadowRoot?.querySelector('[part="avatar"]')?.setAttribute("aria-label", name);
    this.fallback.textContent = initialsOf(name);
    const src = this.getAttribute("src");
    if (!src) {
      this.image.removeAttribute("src");
      this.showFallback();
      return;
    }
    this.image.alt = name;
    if (this.image.getAttribute("src") !== src) {
      this.showFallback();
      this.image.setAttribute("src", src);
    }
  }

  private showFallback(): void {
    if (!this.image || !this.fallback) return;
    this.image.hidden = true;
    this.fallback.hidden = false;
  }
}
