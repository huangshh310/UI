/**
 * FileType 的行为规约：类型解析、标签/字形/图标的互斥渲染与可访问名称。
 */
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { FileType, getFileType, getFileTypeCategory } from "../../index.js";

afterEach(cleanup);

describe("getFileType", () => {
  it("从文件名、路径与 URL 解析扩展名", () => {
    expect(getFileType("report.pdf")).toBe("pdf");
    expect(getFileType("src/components/Button.tsx")).toBe("tsx");
    expect(getFileType("https://example.com/assets/photo.JPG?w=800")).toBe("jpg");
    expect(getFileType("ARCHIVE.ZIP")).toBe("zip");
  });

  it("识别 well-known 文件名、点文件家族与文件夹", () => {
    expect(getFileType("Dockerfile")).toBe("dockerfile");
    expect(getFileType("Dockerfile.dev")).toBe("dockerfile");
    expect(getFileType(".env.local")).toBe("env");
    expect(getFileType(".gitignore")).toBe("git");
    expect(getFileType("go.mod")).toBe("go");
    expect(getFileType("LICENSE")).toBe("txt");
    expect(getFileType("src/assets/")).toBe("folder");
    // Dockerfile.md 以已知扩展名结尾，按 Markdown 处理
    expect(getFileType("Dockerfile.md")).toBe("md");
  });

  it("解析 MIME 类型并回落到媒体家族", () => {
    expect(getFileType("application/pdf")).toBe("pdf");
    expect(getFileType("image/jpeg")).toBe("jpg");
    expect(getFileType("video/quicktime")).toBe("mov");
    expect(getFileType("audio/webm")).toBe("audio");
    expect(getFileType("image/x-custom-unknown")).toBe("image");
    expect(getFileType("application/vnd.sqlite3")).toBe("sqlite");
  });

  it("裸扩展名、家族与无名文件", () => {
    expect(getFileType(".pdf")).toBe("pdf");
    expect(getFileType("notes")).toBe("empty");
    expect(getFileType(".hidden")).toBe("empty");
    expect(getFileType("backup.unknownext")).toBe("unknownext");
  });
});

describe("FileType", () => {
  it("按扩展名渲染带标签的页面并给出可访问名称", () => {
    const { container } = render(<FileType type="pdf" />);
    const el = container.querySelector('[data-slot="file-type"]');

    expect(el?.getAttribute("role")).toBe("img");
    expect(el?.getAttribute("aria-label")).toBe("PDF file");
    expect(el?.getAttribute("data-category")).toBe("document");
    expect(el?.getAttribute("data-variant")).toBe("outline");
    expect(container.querySelector('[data-slot="file-type-label"]')?.textContent).toBe("PDF");
    expect(container.querySelector('[data-slot="file-type-glyph"]')).toBeNull();
  });

  it("家族类型渲染字形而不是标签", () => {
    const { container } = render(<FileType type="image" />);
    expect(container.querySelector('[data-slot="file-type-glyph"]')).not.toBeNull();
    expect(container.querySelector('[data-slot="file-type-label"]')).toBeNull();
  });

  it("未知扩展名渲染中性文件并保留标签", () => {
    const { container } = render(<FileType type="step" />);
    const el = container.querySelector('[data-slot="file-type"]');
    expect(el?.getAttribute("data-category")).toBe("file");
    expect(el?.getAttribute("aria-label")).toBe("STEP file");
    expect(getFileTypeCategory("step")).toBe("file");
  });

  it("label 覆盖扩展名标签并参与可访问名称；icon 取代标签与字形", () => {
    const { container, rerender } = render(<FileType type="docx" label="V3" />);
    const el = container.querySelector('[data-slot="file-type"]');
    expect(el?.getAttribute("aria-label")).toBe("V3, DOCX file");
    expect(container.querySelector('[data-slot="file-type-label"]')?.textContent).toBe("V3");

    rerender(<FileType type="pdf" icon={<svg data-testid="lock" />} />);
    expect(container.querySelector('[data-testid="lock"]')).not.toBeNull();
    expect(container.querySelector('[data-slot="file-type-label"]')).toBeNull();
    expect(container.querySelector('[data-slot="file-type-glyph"]')).toBeNull();
  });

  it("mono 变体使用主题灰类而非类型色", () => {
    const { container } = render(<FileType type="pdf" variant="mono" />);
    const el = container.querySelector('[data-slot="file-type"]');
    expect((el as HTMLElement).style.color).toContain("muted-foreground");
    expect((el as HTMLElement).style.color).not.toContain("234");
  });

  it("empty 与空输入渲染无标签空白页", () => {
    const { container } = render(<FileType type="empty" />);
    expect(container.querySelector('[data-slot="file-type-label"]')).toBeNull();
    expect(container.querySelector('[data-slot="file-type"]')?.getAttribute("data-type")).toBe(
      "empty",
    );
  });
});
