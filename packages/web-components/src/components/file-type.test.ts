/** MattFileType 的 SSR-first 行为规约。 */
import { afterEach, describe, expect, it } from "vitest";
import { MattFileType } from "../index.js";

void MattFileType;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("matt-file-type", () => {
  it("把扩展名解析为家族、标签与可访问名称，暴露 role=img", () => {
    const element = document.createElement("matt-file-type");
    element.setAttribute("type", "pdf");
    document.body.append(element);

    expect(element.shadowRoot).toBeNull();
    expect(element.dataset.type).toBe("pdf");
    expect(element.dataset.category).toBe("document");
    expect(element.dataset.variant).toBe("outline");
    expect(element.getAttribute("role")).toBe("img");
    expect(element.getAttribute("aria-label")).toBe("PDF file");
    expect(element.querySelector('[data-part="label"] span')?.textContent).toBe("PDF");
  });

  it("type attribute 是扩展名或家族；文件名解析由导出函数 getFileType 承担", async () => {
    const { getFileType } = await import("./file-type-resolve.js");
    expect(getFileType("report.docx")).toBe("docx");
    expect(getFileType("https://cdn.example.com/a/b.pdf?v=2#toc")).toBe("pdf");
    expect(getFileType("application/pdf")).toBe("pdf");
    expect(getFileType("archive.tar.gz")).toBe("gz");
  });

  it("家族 type 无标签，绘制家族字形并展开 accessible name", () => {
    const element = document.createElement("matt-file-type");
    element.setAttribute("type", "image");
    document.body.append(element);

    expect(element.querySelector('[data-part="label"]')).toBeNull();
    expect(element.querySelector('g[data-part="glyph"]')).toBeTruthy();
    expect(element.getAttribute("aria-label")).toBe("Image");
  });

  it("未识别扩展名显示自身标签并渲染为中性文件", () => {
    const element = document.createElement("matt-file-type");
    element.setAttribute("type", "xyz");
    document.body.append(element);

    expect(element.dataset.category).toBe("file");
    expect(element.querySelector('[data-part="label"] span')?.textContent).toBe("XYZ");
    expect(element.getAttribute("aria-label")).toBe("XYZ file");
  });

  it("label attribute 是唯一的语义覆盖：版本号保留在 accessible name 里", () => {
    const element = document.createElement("matt-file-type");
    element.setAttribute("type", "docx");
    element.setAttribute("label", "V3");
    document.body.append(element);

    expect(element.querySelector('[data-part="label"] span')?.textContent).toBe("V3");
    expect(element.getAttribute("aria-label")).toBe("V3, DOCX file");
  });

  it("solid 变体补全浅色折角块，切回 outline 时移除", () => {
    const element = document.createElement("matt-file-type");
    element.setAttribute("type", "pdf");
    element.setAttribute("variant", "solid");
    document.body.append(element);

    expect(element.dataset.variant).toBe("solid");
    expect(element.querySelector('[data-part="flap"]')).toBeTruthy();

    element.setAttribute("variant", "outline");
    expect(element.querySelector('[data-part="flap"]')).toBeNull();
  });

  it("glyph attribute 抑制标签并让家族类型优先于扩展名标签", () => {
    const element = document.createElement("matt-file-type");
    element.setAttribute("type", "pdf");
    element.setAttribute("glyph", "");
    document.body.append(element);

    expect(element.querySelector('[data-part="label"]')).toBeNull();
    expect(element.querySelector('g[data-part="glyph"]')).toBeTruthy();
  });

  it("消费方 data-icon 子节点替代字形与标签", () => {
    const element = document.createElement("matt-file-type");
    element.setAttribute("type", "pdf");
    element.innerHTML = '<span data-icon><svg data-testid="lock"></svg></span>';
    document.body.append(element);

    expect(element.querySelector('[data-part="label"]')).toBeNull();
    expect(element.querySelector("g[data-part=glyph]")).toBeNull();
    expect(element.querySelector("[data-icon] svg")).toBeTruthy();
  });

  it("空 label attribute 完全隐藏标签", () => {
    const element = document.createElement("matt-file-type");
    element.setAttribute("type", "pdf");
    element.setAttribute("label", "");
    document.body.append(element);

    expect(element.querySelector('[data-part="label"]')).toBeNull();
  });

  it("adopt 服务端 SVG 结构而不重复创建页面路径", () => {
    const element = document.createElement("matt-file-type");
    element.setAttribute("type", "pdf");
    element.innerHTML =
      '<svg data-file-type-icon viewBox="0 0 24 24"><path data-part="page" d="M1 1"/></svg>';
    document.body.append(element);

    const pages = element.querySelectorAll('[data-part="page"]');
    expect(pages.length).toBe(1);
    // adopt 后的补齐：fold 路径与标签被客户端生成
    expect(element.querySelector('[data-part="fold"]')).toBeTruthy();
    expect(element.querySelector('[data-part="label"] span')?.textContent).toBe("PDF");
  });

  it("type attribute 变更触发重渲染", () => {
    const element = document.createElement("matt-file-type");
    element.setAttribute("type", "pdf");
    document.body.append(element);

    element.setAttribute("type", "mp3");
    expect(element.dataset.type).toBe("mp3");
    expect(element.dataset.category).toBe("audio");
    expect(element.querySelector('[data-part="label"] span')?.textContent).toBe("MP3");
    expect(element.getAttribute("aria-label")).toBe("MP3 file");
  });
});
