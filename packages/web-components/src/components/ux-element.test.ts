/**
 * MattUxElement 与全部 479 个跨框架自定义元素的行为规约。
 */
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { registerMattUxElements } from "../index.js";
import { UX_ELEMENT_DEFINITIONS } from "./ux/index.js";

const NATIVE_UX_TAGS = new Set(UX_ELEMENT_DEFINITIONS.map(([tag]) => tag));

const NOOP = () => {};

const createCanvasStub = (): CanvasRenderingContext2D => {
  const gradient = { addColorStop: NOOP };
  return new Proxy(
    {
      canvas: { width: 300, height: 150 },
      measureText: (text: string) => ({ width: text.length * 7 }),
      createLinearGradient: () => gradient,
      createRadialGradient: () => gradient,
      createConicGradient: () => gradient,
      createImageData: (w: number, h: number) => ({
        width: w,
        height: h,
        data: new Uint8ClampedArray(Math.max(1, w * h * 4)),
      }),
      getImageData: (_x: number, _y: number, w: number, h: number) => ({
        width: w,
        height: h,
        data: new Uint8ClampedArray(Math.max(1, w * h * 4)),
      }),
    },
    {
      get(target, prop) {
        if (prop in target) return target[prop as keyof typeof target];
        return NOOP;
      },
      set(target, prop, value) {
        (target as Record<PropertyKey, unknown>)[prop] = value;
        return true;
      },
    },
  ) as unknown as CanvasRenderingContext2D;
};

let originalScrollTo: typeof Element.prototype.scrollTo | undefined;
let registeredTags: readonly string[] = [];

beforeAll(async () => {
  registeredTags = await registerMattUxElements();
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
    () => createCanvasStub() as never,
  );
  vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockImplementation(() => "");
  originalScrollTo = Element.prototype.scrollTo;
  if (typeof Element.prototype.scrollTo !== "function") {
    Element.prototype.scrollTo = NOOP;
  }
  const svgProto = SVGElement.prototype as SVGElement & {
    getTotalLength?: () => number;
    getPointAtLength?: (distance: number) => { x: number; y: number };
  };
  if (typeof svgProto.getTotalLength !== "function") {
    svgProto.getTotalLength = () => 100;
  }
  if (typeof svgProto.getPointAtLength !== "function") {
    svgProto.getPointAtLength = () => ({ x: 0, y: 0 });
  }
});

afterAll(() => {
  vi.restoreAllMocks();
  if (originalScrollTo) Element.prototype.scrollTo = originalScrollTo;
});

afterEach(() => {
  document.body.innerHTML = "";
});

describe("MattUxElement 跨框架自定义元素", () => {
  it("注册全部 <matt-*> 自定义元素并可正常挂载与卸载", () => {
    expect(registeredTags.length).toBeGreaterThanOrEqual(479);
    const failures: string[] = [];

    for (const tag of registeredTags) {
      if (!customElements.get(tag)) {
        failures.push(`${tag}: 未注册`);
        continue;
      }
      const el = document.createElement(tag);
      el.setAttribute("reduced-motion", "");
      document.body.append(el);
      if (!NATIVE_UX_TAGS.has(tag)) {
        const uxId = el.getAttribute("data-ux-id");
        if (!uxId || !el.querySelector(`.ux.u${uxId}`)) {
          failures.push(`${tag}: 缺少 .ux.u${uxId ?? "?"}`);
        }
      }
      el.remove();
    }

    expect(failures).toEqual([]);
  }, 30_000);

  it("matt-liquid-glass-button 响应点击与 theme 属性", () => {
    const el = document.createElement("matt-liquid-glass-button");
    el.setAttribute("theme", "dark");
    el.setAttribute("reduced-motion", "");
    document.body.append(el);

    expect(el.getAttribute("data-theme")).toBe("dark");
    const root = el.querySelector<HTMLElement>(".u001");
    const button = el.querySelector<HTMLButtonElement>(".u001-btn");
    expect(root?.dataset.state).toBe("idle");

    button?.click();
    expect(root?.dataset.state).toBe("load");
  });

  it("matt-pixel-editor 使用 fluid 舞台并生成 64 个像素单元", () => {
    const el = document.createElement("matt-pixel-editor");
    document.body.append(el);

    const stage = el.querySelector('[data-ux-stage="fluid"]');
    const cells = el.querySelectorAll(".pixel");
    expect(stage).not.toBeNull();
    expect(cells).toHaveLength(64);
  });
});
