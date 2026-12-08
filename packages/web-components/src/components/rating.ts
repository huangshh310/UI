/**
 * matt-rating：SSR-first 的跨框架星级评分。
 *
 * SSR 契约：宿主携带 value/max/step 等 attribute，light DOM 中是
 * data-part="track" 的星形容器与 data-part="star" 的重复星位，
 * 每颗星内层 data-part="fill" 的宽度百分比由 SSR 或客户端同步。
 * 交互模型与 canonical React Rating 逐项对称：slider 角色、键盘先对齐
 * 再按 step 步进、Home/End 跳两端、指针按比例向上取整到所在星位，
 * 提交后悬停预览让位并写回 value attribute 派发 change/matt-change。
 * 表单参与：name 存在时在 light DOM 维护同步隐藏 input，form.reset 还原初始值。
 */
import { SafeHTMLElement, emitChange, upgradeProperties } from "../utils/dom.js";
import { bindFormReset, syncHiddenFormInput } from "../utils/form-control.js";

const STAR_PATH =
  "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z";

/** 渲染一颗星的 SSR 结构：底星 + 宽度裁切的填充星 */
const renderStar = (fillPercent: number): string =>
  `<span data-part="star">` +
  `<svg data-part="base" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${STAR_PATH}"/></svg>` +
  `<span data-part="fill" style="width: ${fillPercent}%">` +
  `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${STAR_PATH}"/></svg>` +
  `</span></span>`;

/** step 的小数位数决定对齐精度：0.1 步进不会产出 0.30000000000000004 这类浮点噪声 */
const decimalPlaces = (step: number): number => {
  const text = String(step);
  const dot = text.indexOf(".");
  return dot === -1 ? 0 : text.length - dot - 1;
};

export class MattRating extends SafeHTMLElement {
  static observedAttributes = ["value", "max", "step", "readonly", "disabled", "name", "size"];

  private unbindReset: (() => void) | null = null;
  private initialValue: number | null = null;
  private hoverValue: number | null = null;
  /** SSR 作者在 track 上自写的 aria-label;内核状态切换时尊重它 */
  private authorLabel: string | null = null;

  connectedCallback(): void {
    upgradeProperties(this, ["value"]);
    // 初始值只记录一次：元素被移动重挂后 form.reset 仍还原到首次挂载的分值
    if (this.initialValue === null) this.initialValue = this.value;
    this.captureAuthorLabel();
    this.ensureStructure();
    this.sync();
    this.bindTrackEvents();
    this.unbindReset = bindFormReset(this, () => {
      this.value = this.initialValue ?? 0;
    });
  }

  disconnectedCallback(): void {
    this.unbindTrackEvents();
    this.unbindReset?.();
    this.unbindReset = null;
  }

  attributeChangedCallback(name: string): void {
    if (!this.isConnected) return;
    // max 变化时星位数量必须跟随重建,否则指针映射与 ARIA 上限错位
    if (name === "max") this.ensureStructure();
    this.sync();
  }

  /** JS 属性镜像 attribute，框架在升级前赋值也不会丢失 */
  get value(): number {
    return Number(this.getAttribute("value") ?? 0) || 0;
  }

  set value(next: number) {
    this.setAttribute("value", String(next));
  }

  private get interactive(): boolean {
    return !this.hasAttribute("readonly") && !this.hasAttribute("disabled");
  }

  private get max(): number {
    return Math.max(1, Number(this.getAttribute("max") ?? 5) || 5);
  }

  private get step(): number {
    const raw = Number(this.getAttribute("step") ?? 1);
    return Number.isFinite(raw) && raw > 0 ? Math.max(raw, 0.1) : 1;
  }

  private get track(): HTMLElement | null {
    return this.querySelector(':scope > [data-part="track"]');
  }

  /** 事件只挂 track:宿主上的兄弟节点(数值文本等)不参与指针换算 */
  private bindTrackEvents(): void {
    const track = this.track;
    if (!track) return;
    track.addEventListener("click", this.handleClick);
    track.addEventListener("keydown", this.handleKeydown);
    track.addEventListener("mousemove", this.handlePointerMove);
    track.addEventListener("mouseleave", this.handlePointerLeave);
  }

  private unbindTrackEvents(): void {
    const track = this.track;
    if (!track) return;
    track.removeEventListener("click", this.handleClick);
    track.removeEventListener("keydown", this.handleKeydown);
    track.removeEventListener("mousemove", this.handlePointerMove);
    track.removeEventListener("mouseleave", this.handlePointerLeave);
  }

  /** SSR 作者自带的 aria-label 优先于内核生成的分值文本 */
  private captureAuthorLabel(): void {
    const track = this.track;
    if (!track || this.authorLabel !== null) return;
    const label = track.getAttribute("aria-label");
    // 内核自己生成的标签以"评分 "开头且形如"评分 x / y",不算作者标签
    if (label && !/^评分 [\d.]+ \/ \d+$/.test(label)) this.authorLabel = label;
  }

  /** 补齐或修剪星位结构;SSR 结构数量匹配时 adopt 不重建 */
  private ensureStructure(): void {
    let track = this.track;
    if (!track) {
      track = document.createElement("div");
      track.setAttribute("data-part", "track");
      this.prepend(track);
    }
    const stars = track.querySelectorAll('[data-part="star"]');
    if (stars.length === this.max) return;
    if (stars.length === 0) {
      track.innerHTML = Array.from({ length: this.max }, (_, index) => {
        const fillPercent = Math.min(Math.max(this.value - index, 0), 1) * 100;
        return renderStar(fillPercent);
      }).join("");
      return;
    }
    // 数量不匹配:按 max 增删,保留已有星位的作者定制属性
    if (stars.length < this.max) {
      const deficit = this.max - stars.length;
      const extra = Array.from({ length: deficit }, () => renderStar(0)).join("");
      stars[stars.length - 1]?.insertAdjacentHTML("afterend", extra);
    } else {
      for (let index = this.max; index < stars.length; index += 1) stars[index]?.remove();
    }
  }

  private align(value: number): number {
    const aligned = Math.round(value / this.step) * this.step;
    const rounded = Number(aligned.toFixed(Math.max(decimalPlaces(this.step), 0)));
    return Math.min(Math.max(rounded, 0), this.max);
  }

  /** 全量同步：填充宽度、slider ARIA、隐藏 input、数值文本与 data 镜像 */
  private sync(): void {
    const max = this.max;
    const value = Math.min(Math.max(this.value, 0), max);
    const display = this.interactive && this.hoverValue !== null ? this.hoverValue : value;
    const track = this.track;

    track?.querySelectorAll('[data-part="star"]').forEach((star, index) => {
      const fillPercent = Math.min(Math.max(display - index, 0), 1) * 100;
      const fill = star.querySelector('[data-part="fill"]') as HTMLElement | null;
      if (fill) fill.style.width = `${fillPercent}%`;
    });

    if (track) this.syncAria(track, value, max);
    // SSR 作者渲染的数值文本跟随当前展示值
    const valueLabel = this.querySelector('[data-part="value"]');
    if (valueLabel) valueLabel.textContent = display.toFixed(1);
    this.dataset.size = this.getAttribute("size") ?? "default";
    syncHiddenFormInput(this, this.interactive ? String(value) : null);
  }

  /** slider/img 角色切换：作者自写 aria-label 优先,内核生成的分值文本随状态正确更替 */
  private syncAria(track: HTMLElement, value: number, max: number): void {
    if (!this.interactive) {
      track.setAttribute("role", "img");
      track.setAttribute("aria-label", this.authorLabel ?? `评分 ${value} / ${max}`);
      for (const attr of [
        "tabindex",
        "aria-valuemin",
        "aria-valuemax",
        "aria-valuenow",
        "aria-valuetext",
      ]) {
        track.removeAttribute(attr);
      }
    } else {
      track.setAttribute("role", "slider");
      track.setAttribute("tabindex", "0");
      track.setAttribute("aria-valuemin", "0");
      track.setAttribute("aria-valuemax", String(max));
      track.setAttribute("aria-valuenow", String(value));
      track.setAttribute("aria-valuetext", `${value} / ${max}`);
      track.setAttribute("aria-label", this.authorLabel ?? "评分");
    }
    if (this.hasAttribute("disabled")) track.setAttribute("aria-disabled", "true");
    else track.removeAttribute("aria-disabled");
  }

  /** 指针横向比例 → 候选值：向上对齐到所在星位,指向哪颗就预览/提交到哪颗 */
  private valueFromPointer(event: MouseEvent): number | null {
    const track = this.track;
    if (!track) return null;
    const rect = track.getBoundingClientRect();
    if (rect.width === 0) return null;
    const ratio = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
    if (ratio === 0) return null;
    return this.align(Math.ceil((ratio * this.max) / this.step) * this.step);
  }

  private handlePointerMove = (event: MouseEvent): void => {
    if (!this.interactive) return;
    const hover = this.valueFromPointer(event) ?? 0;
    if (hover !== this.hoverValue) {
      this.hoverValue = hover;
      this.sync();
    }
  };

  private handlePointerLeave = (): void => {
    if (this.hoverValue !== null) {
      this.hoverValue = null;
      this.sync();
    }
  };

  private handleClick = (event: MouseEvent): void => {
    if (!this.interactive) return;
    const next = this.valueFromPointer(event);
    if (next !== null) this.commit(next);
  };

  private handleKeydown = (event: KeyboardEvent): void => {
    if (!this.interactive) return;
    // 先把当前值对齐到 step 再步进,避免分数初始值一次跳两档
    const aligned = this.align(Math.min(Math.max(this.value, 0), this.max));
    const actions: Record<string, number> = {
      ArrowRight: this.align(aligned + this.step),
      ArrowUp: this.align(aligned + this.step),
      ArrowLeft: this.align(aligned - this.step),
      ArrowDown: this.align(aligned - this.step),
      Home: 0,
      End: this.max,
    };
    const next = actions[event.key];
    if (next === undefined) return;
    event.preventDefault();
    this.commit(next);
  };

  private commit(next: number): void {
    const previous = this.value;
    this.value = next;
    // 提交后指针悬停预览必须让位,否则键盘步进结果不可见
    this.hoverValue = null;
    this.sync();
    if (next !== previous) emitChange(this, { value: next });
  }
}
