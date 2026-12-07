/**
 * MattUxElement：跨框架（Web / React / Vue / Svelte / Solid / Angular）共享的
 * Light-DOM 自定义元素基类，供全部 480 个交互式 UI 元素复用。
 *
 * 视觉由 @matt-ui/web-components/styles.css（Token 桥接）与元素作用域 .uNNN 样式表提供；
 * 支持 theme、reduced-motion 与 fit 属性，并在 disconnectedCallback 时完整清理资源。
 */
import { SafeHTMLElement } from "../utils/dom.js";
import { mountUxKernel, type UxKernelSpec } from "./ux-runtime.js";

const readMaxHeight = (host: HTMLElement): number | null => {
  const raw = window.getComputedStyle(host).getPropertyValue("--ux-fit-max-h").trim();
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
};

const applyFitScale = (host: HTMLElement, stage: HTMLElement): void => {
  const root = stage.firstElementChild as HTMLElement | null;
  if (!root) return;
  const availableW = host.clientWidth;
  const naturalW = Math.max(stage.offsetWidth, root.offsetWidth);
  const naturalH = Math.max(stage.offsetHeight, root.offsetHeight);
  if (!availableW || !naturalW || !naturalH) return;

  const maxH = readMaxHeight(host);
  const scale = Math.min(1, availableW / naturalW, maxH ? maxH / naturalH : 1);
  if (scale >= 0.999) {
    stage.style.transform = "";
    host.style.height = "";
    host.style.overflow = "";
    return;
  }
  stage.style.transform = `scale(${scale.toFixed(4)})`;
  stage.style.transformOrigin = "center center";
  host.style.height = `${Math.ceil(naturalH * scale)}px`;
  host.style.overflow = "hidden";
};

export abstract class MattUxElement extends SafeHTMLElement {
  static observedAttributes = ["theme", "reduced-motion", "fit"];

  protected abstract readonly spec: UxKernelSpec;
  private stage?: HTMLDivElement;
  private teardown?: () => void;
  private resizeObserver?: ResizeObserver;

  connectedCallback(): void {
    this.setAttribute("data-matt-ux-host", "");
    this.setAttribute("data-slot", this.spec.slug);
    this.setAttribute("data-ux-id", this.spec.id);
    this.syncHostAttributes();
    this.mountStage();
    this.syncFitObserver();
  }

  disconnectedCallback(): void {
    this.teardown?.();
    this.teardown = undefined;
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
  }

  attributeChangedCallback(name: string): void {
    if (!this.isConnected) return;
    this.syncHostAttributes();
    if (name === "reduced-motion") {
      this.teardown?.();
      this.mountStage();
    }
    if (name === "fit") {
      this.syncFitObserver();
    }
  }

  private syncHostAttributes(): void {
    const theme = this.getAttribute("theme");
    if (theme === "light" || theme === "dark") {
      this.setAttribute("data-theme", theme);
    } else {
      this.removeAttribute("data-theme");
    }
    if (this.hasAttribute("reduced-motion")) {
      this.setAttribute("data-reduced-motion", "true");
    } else {
      this.removeAttribute("data-reduced-motion");
    }
  }

  private mountStage(): void {
    let stage = this.stage;
    if (!stage) {
      stage = document.createElement("div");
      stage.setAttribute("data-ux-stage", this.spec.fluid ? "fluid" : "fixed");
      while (this.firstChild) {
        stage.append(this.firstChild);
      }
      this.append(stage);
      this.stage = stage;
    } else if (!stage.isConnected) {
      this.append(stage);
    }
    const reducedMotion = this.hasAttribute("reduced-motion") ? true : undefined;
    this.teardown = mountUxKernel(stage, this.spec, reducedMotion);
  }

  private syncFitObserver(): void {
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
    const stage = this.stage;
    if (!stage) return;
    if (!this.hasAttribute("fit")) {
      stage.style.transform = "";
      this.style.height = "";
      this.style.overflow = "";
      return;
    }
    const measure = () => applyFitScale(this, stage);
    window.requestAnimationFrame(measure);
    if (typeof ResizeObserver === "undefined") return;
    this.resizeObserver = new ResizeObserver(measure);
    this.resizeObserver.observe(this);
    this.resizeObserver.observe(stage);
  }
}

export const createMattUxElementClass = (spec: UxKernelSpec): CustomElementConstructor =>
  class extends MattUxElement {
    protected readonly spec = spec;
  };
