/**
 * matt-file-type：SSR-first 的跨框架文件类型图标。
 *
 * 颜色与形态契约由静态 CSS（file-type.css + file-type-colors.css）按
 * data-type/data-variant attribute 表达；客户端元素负责把 type 解析为
 * 家族/标签、生成页面 SVG、家族字形与扩展名标签，并同步 role/aria 名称。
 * 数据与解析逻辑由 scripts/sync-ux-kernel.mjs 从 packages/ui 单源同步。
 *
 * 交互约定：元素自身不可聚焦、无键盘行为；
 * 需要操作时由外层 button 或 a 包装并提供自己的可访问名称。
 */
import { SafeHTMLElement } from "../utils/dom.js";
import { FILE_TYPE_GLYPHS_DATA } from "./file-type-glyphs-data.js";
import type { FileTypeGlyphShape } from "./file-type-glyphs-data.js";
import { fileTypeAccessibleName, resolveFileType } from "./file-type-resolve.js";
import type { ResolvedFileType } from "./file-type-resolve.js";

const SVG_NS = "http://www.w3.org/2000/svg";

/** 页面轮廓：16×20 单位，2 单位圆角，右上角 6 单位圆弧折角 */
const PAGE_PATH =
  "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h7.586a2 2 0 0 1 1.414.586l4.414 4.414A2 2 0 0 1 20 8.414V20a2 2 0 0 1-2 2Z";
const FOLD_PATH = "M14 2v5a1 1 0 0 0 1 1h5";
/** 折角正面：沿页面边缘描绘，永不超出页面 */
const FLAP_PATH =
  "M13.586 2a2 2 0 0 1 1.414.586l4.414 4.414A2 2 0 0 1 20 8.414V8h-5a1 1 0 0 1-1-1V2Z";

const svgEl = (tag: string, attrs: Record<string, string>): SVGElement => {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
  return el;
};

/** 笔画不随 SVG 缩放，保证任何尺寸下都是清晰的 1px 线条 */
const NON_SCALING = { "vector-effect": "non-scaling-stroke" };

type GlyphShapes = readonly FileTypeGlyphShape[];

/** adopt 已有的 SSR svg 结构，缺失时补建骨架 */
const ensureSvg = (host: HTMLElement): SVGElement => {
  const existing = host.querySelector<SVGElement>(":scope > svg[data-file-type-icon]");
  if (existing) return existing;
  const svg = svgEl("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
    focusable: "false",
    "data-file-type-icon": "",
  });
  host.prepend(svg);
  return svg;
};

/** adopt 或补建一条 data-part 路径 */
const ensurePath = (svg: Element, part: string, d: string, scaling = true): SVGElement => {
  const existing = svg.querySelector<SVGElement>(`:scope > path[data-part="${part}"]`);
  if (existing) return existing;
  const path = svgEl("path", { ...(scaling ? NON_SCALING : {}), d, "data-part": part });
  svg.append(path);
  return path;
};

export class MattFileType extends SafeHTMLElement {
  static observedAttributes = ["type", "variant", "size", "label", "glyph"];

  connectedCallback(): void {
    this.sync();
  }

  attributeChangedCallback(): void {
    this.sync();
  }

  /** data-* 镜像与可访问名称：CSS 契约与辅助技术共用的事实源 */
  private syncIdentity(resolved: ResolvedFileType, variant: string, label: string | null): void {
    this.dataset.type = resolved.type;
    this.dataset.category = resolved.category;
    this.dataset.variant = variant;
    this.dataset.size = this.getAttribute("size") ?? "default";
    this.setAttribute("role", "img");
    const name = fileTypeAccessibleName(resolved, label || undefined);
    if (name) this.setAttribute("aria-label", name);
  }

  private sync(): void {
    const resolved = resolveFileType(this.getAttribute("type") ?? undefined);
    const variant = this.getAttribute("variant") ?? "outline";
    const label = this.getAttribute("label");
    this.syncIdentity(resolved, variant, label);

    const content = this.contentPlan(resolved, label);
    this.renderPage(variant, content.glyphShapes);
    this.renderLabel(content.text);
  }

  /** 内容三态裁决：图标优先于标签，glyph 优先于两者 */
  private contentPlan(
    resolved: ResolvedFileType,
    label: string | null,
  ): { text: string | null; glyphShapes: GlyphShapes | null } {
    // null 与空字符串一样隐藏标签；不传 attribute 时回落到扩展名标签
    const text = label !== null ? label : (resolved.label ?? "");
    // 消费方直接放入的 light DOM 子节点视为自定义图标，取代字形与标签
    const customIcon = this.querySelector(":scope > [data-icon]");
    const showLabel = text !== "" && !this.hasAttribute("glyph") && !customIcon;
    const glyphShapes =
      showLabel || customIcon ? null : (FILE_TYPE_GLYPHS_DATA[resolved.category] ?? null);
    return { text: showLabel ? text : null, glyphShapes };
  }

  /** 页面 SVG：adopt 已有的 SSR 结构（缺失时补齐），按当前状态重排字形 */
  private renderPage(variant: string, glyphShapes: GlyphShapes | null): void {
    const svg = ensureSvg(this);
    // 层叠顺序固定为 page→flap→fold→glyph，与 SSR 契约一致：
    // flap 压在 page 上，fold 压在最上，缺 page 时补到最前避免实心页盖住其余部分
    let page = svg.querySelector(':scope > path[data-part="page"]');
    if (!page) {
      page = svgEl("path", { ...NON_SCALING, d: PAGE_PATH, "data-part": "page" });
      svg.prepend(page);
    }
    ensurePath(svg, "fold", FOLD_PATH);
    // 折角正面只在 solid 变体存在：实心页上的浅色折角块
    let flap = svg.querySelector(':scope > path[data-part="flap"]');
    if (variant === "solid") {
      if (!flap) {
        flap = svgEl("path", { d: FLAP_PATH, "data-part": "flap" });
        const fold = svg.querySelector(':scope > path[data-part="fold"]');
        svg.insertBefore(flap, fold);
      }
    } else {
      flap?.remove();
    }

    let glyph = svg.querySelector(':scope > g[data-part="glyph"]');
    if (!glyphShapes || glyphShapes.length === 0) {
      glyph?.remove();
      return;
    }
    if (!glyph) {
      glyph = document.createElementNS(SVG_NS, "g");
      glyph.setAttribute("data-part", "glyph");
      glyph.setAttribute("stroke", "currentColor");
      svg.append(glyph);
    }
    glyph.textContent = "";
    for (const [tag, attrs] of glyphShapes) {
      glyph.append(svgEl(tag, { ...NON_SCALING, ...attrs }));
    }
  }

  /** 扩展名标签徽章：--file-type-chars 驱动字号收缩 */
  private renderLabel(text: string | null): void {
    let badge = this.querySelector<HTMLElement>(':scope > [data-part="label"]');
    if (text === null) {
      badge?.remove();
      return;
    }
    if (!badge) {
      badge = document.createElement("span");
      badge.setAttribute("data-part", "label");
      badge.append(document.createElement("span"));
      this.append(badge);
    }
    badge.style.setProperty("--file-type-chars", String(text.length));
    const inner = badge.firstElementChild;
    if (inner) inner.textContent = text;
  }
}
