/**
 * 全量校验扩展交互画廊组件集合（@matt-ui/ui/catalog）：
 * - 验证全部 479 个组件均从 ./ux-exports/index.js 公开子入口导出，且不再污染 @matt-ui/ui 主入口；
 * - 逐一在 React 环境中真实挂载与卸载，确保零运行时异常、正确渲染 .ux 根节点并注入/回收作用域样式；
 * - 抽样验证跨分类代表组件的真实交互行为。
 */
import { cleanup, fireEvent, render } from "@testing-library/react";
import type { ComponentType } from "react";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import * as UI from "./index.js";
import * as UX_EXPORTS from "./ux-exports/index.js";

type UxComponent = ComponentType<{ theme?: "light" | "dark"; reducedMotion?: boolean }>;

const UX_NAMES = Object.entries(UX_EXPORTS)
  .filter(([name, value]) => name !== "UxElement" && typeof value === "function")
  .map(([name]) => name);

const CATALOG_UX_ENTRIES = UX_NAMES.map(
  (name) => [name, (UX_EXPORTS as Record<string, unknown>)[name] as UxComponent] as const,
);

const NOOP = () => {};

/** jsdom 未实现的 Canvas 2D API 的轻量测试桩，仅用于本测试文件 */
const createCanvasContextStub = (): CanvasRenderingContext2D => {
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
let originalGetTotalLength: (() => number) | undefined;
let originalGetPointAtLength: ((distance: number) => { x: number; y: number }) | undefined;

beforeAll(() => {
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
    () => createCanvasContextStub() as never,
  );
  vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockImplementation(() => "");
  originalScrollTo = Element.prototype.scrollTo;
  if (typeof Element.prototype.scrollTo !== "function") {
    Element.prototype.scrollTo = () => {};
  }
  const svgProto = SVGElement.prototype as SVGElement & {
    getTotalLength?: () => number;
    getPointAtLength?: (distance: number) => { x: number; y: number };
  };
  originalGetTotalLength = svgProto.getTotalLength;
  originalGetPointAtLength = svgProto.getPointAtLength;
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
  else Reflect.deleteProperty(Element.prototype, "scrollTo");
  const svgProto = SVGElement.prototype as SVGElement & {
    getTotalLength?: () => number;
    getPointAtLength?: (distance: number) => { x: number; y: number };
  };
  if (originalGetTotalLength) svgProto.getTotalLength = originalGetTotalLength;
  else Reflect.deleteProperty(svgProto, "getTotalLength");
  if (originalGetPointAtLength) svgProto.getPointAtLength = originalGetPointAtLength;
  else Reflect.deleteProperty(svgProto, "getPointAtLength");
});

afterEach(() => {
  cleanup();
});

/** 已从 UxElement 迁移为原生 React 组件的 catalog 条目 */
const NATIVE_CATALOG_COMPONENTS = new Set<string>(["AdventDoors"]);

const checkNativeComponent = (name: string, Component: UxComponent): string | null => {
  const { container, unmount } = render(<Component />);
  const root = container.firstElementChild;
  const slotRoot = container.querySelector<HTMLElement>("[data-slot]");
  unmount();
  if (!root) return `${name}: 未渲染根节点`;
  if (!slotRoot) return `${name}: 缺少 data-slot 语义根节点`;
  if (container.firstElementChild !== null) return `${name}: 卸载后未清空渲染节点`;
  return null;
};

const checkUxComponent = (name: string, Component: UxComponent): string | null => {
  const { container, unmount } = render(<Component reducedMotion />);
  const host = container.querySelector<HTMLElement>("[data-ux-id]");
  const uxId = host?.dataset.uxId;
  if (!host || !uxId) {
    unmount();
    return `${name}: 缺少 data-ux-id 宿主节点`;
  }
  const root = host.querySelector(`.ux.u${uxId}`);
  const styleTag = document.querySelector(`style[data-matt-ux="u${uxId}"]`);
  unmount();
  if (!root) return `${name}: 缺少 .ux.u${uxId} 根节点`;
  if (!styleTag) return `${name}: 缺少 style[data-matt-ux="u${uxId}"]`;
  if (document.querySelector(`style[data-matt-ux="u${uxId}"]`)) {
    return `${name}: 卸载后未回收 style[data-matt-ux="u${uxId}"]`;
  }
  return null;
};

const checkSingleComponent = (name: string, Component: UxComponent): string | null => {
  try {
    return NATIVE_CATALOG_COMPONENTS.has(name)
      ? checkNativeComponent(name, Component)
      : checkUxComponent(name, Component);
  } catch (error) {
    return `${name}: ${error instanceof Error ? error.message : String(error)}`;
  }
};

describe("扩展交互画廊组件全量校验", () => {
  it("从 @matt-ui/ui/catalog 子入口完整导出全部 479 个画廊组件且不污染主入口", () => {
    expect(UX_NAMES).toHaveLength(479);
    for (const [name, Component] of CATALOG_UX_ENTRIES) {
      expect(typeof Component, `${name} 应从 catalog 入口导出`).toBe("function");
    }
    expect("FileUpload" in UI).toBe(false);
    expect("LiquidGlassButton" in UI).toBe(false);
    expect("UxElement" in UI).toBe(false);
  });

  it("全部 479 个组件均可无错挂载、渲染语义根节点、注入并在卸载后回收样式", () => {
    const failures = CATALOG_UX_ENTRIES.map(([name, Component]) =>
      checkSingleComponent(name, Component),
    ).filter((item): item is string => item !== null);

    expect(failures).toEqual([]);
  }, 30_000);

  it("LiquidGlassButton 点击后进入 load 状态并设置 aria-busy", () => {
    const { container } = render(<UX_EXPORTS.LiquidGlassButton reducedMotion />);
    const root = container.querySelector<HTMLElement>(".u001");
    const button = container.querySelector<HTMLButtonElement>(".u001-btn");

    expect(root?.dataset.state).toBe("idle");
    fireEvent.click(button!);
    expect(root?.dataset.state).toBe("load");
    expect(button?.getAttribute("aria-busy")).toBe("true");
  });

  it("MagnifyDock 点击应用图标后点亮运行状态并触发弹跳类", () => {
    const { container } = render(<UX_EXPORTS.MagnifyDock reducedMotion />);
    const iconButton = container.querySelector<HTMLButtonElement>(".u208-a");

    expect(iconButton).not.toBeNull();
    fireEvent.click(iconButton!);
    expect(iconButton?.classList.contains("is-run")).toBe(true);
    expect(iconButton?.classList.contains("is-hop")).toBe(true);
  });

  it("ThemeModeToggle 点击后切换 aria-checked 状态", () => {
    const { container } = render(<UX_EXPORTS.ThemeModeToggle reducedMotion />);
    const toggle = container.querySelector<HTMLButtonElement>('[role="switch"]');

    expect(toggle?.getAttribute("aria-checked")).toBe("false");
    fireEvent.click(toggle!);
    expect(toggle?.getAttribute("aria-checked")).toBe("true");
  });

  it("GooeyFabMenu 点击主按钮后展开操作菜单并更新 aria-expanded", () => {
    const { container } = render(<UX_EXPORTS.GooeyFabMenu reducedMotion />);
    const trigger = container.querySelector<HTMLButtonElement>("button[aria-expanded]");

    expect(trigger?.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(trigger!);
    expect(trigger?.getAttribute("aria-expanded")).toBe("true");
  });

  it("StarRating 点击星级后更新评分与 aria-valuenow", () => {
    const { container } = render(<UX_EXPORTS.StarRating reducedMotion />);
    const slider = container.querySelector<HTMLElement>('[role="slider"]');
    const stars = container.querySelectorAll<HTMLElement>(".u016-s");

    expect(stars).toHaveLength(5);
    fireEvent.click(stars[3]!);
    expect(slider?.getAttribute("aria-valuenow")).toBe("4");
  });
});
