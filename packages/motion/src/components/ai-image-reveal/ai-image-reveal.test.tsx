import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AiImageReveal, type AiImageRevealPhase } from "../../index.js";

afterEach(cleanup);

describe("AiImageReveal", () => {
  it("未传入图片地址时处于极光等待态并展示提示词与自定义 labels", () => {
    const { container } = render(
      <AiImageReveal
        alt="暮色山湖"
        prompt="暮色下的平静高山湖泊，柔和雾霭"
        labels={{ generating: "Rendering light field…" }}
      />,
    );

    const root = container.querySelector('[data-slot="ai-image-reveal"]');
    expect(root?.getAttribute("aria-busy")).toBe("true");
    expect(root?.getAttribute("data-variant")).toBe("default");
    expect(screen.getAllByText("Rendering light field…").length).toBeGreaterThan(0);
    expect(screen.getByText("暮色下的平静高山湖泊，柔和雾霭")).toBeTruthy();
    expect(container.querySelector('[data-slot="ai-image-reveal-aurora"]')).toBeTruthy();
  });

  it("generatingLabel 优先于 labels.generating，并拦截非白名单协议图片地址", () => {
    const onPhaseChange = vi.fn<(phase: AiImageRevealPhase) => void>();
    const { container } = render(
      <AiImageReveal
        src="javascript:alert(1)"
        alt="不安全地址"
        generatingLabel="等待合法图像…"
        labels={{ generating: "默认等待" }}
        onPhaseChange={onPhaseChange}
      />,
    );

    expect(screen.getAllByText("等待合法图像…").length).toBeGreaterThan(0);
    expect(container.querySelector('[data-phase="idle"]')).toBeTruthy();
    expect(onPhaseChange).toHaveBeenCalledWith("idle");
  });

  it("generating=true 时保持等待态并支持 framed/glass 变体与左上角 badge", () => {
    const { container, rerender } = render(
      <AiImageReveal
        src="data:image/gif;base64,R0lGODlhAQABAAAAACw="
        alt="极光"
        variant="framed"
        radius="xl"
        badge="1024×1024 · Imagen"
        generating
      />,
    );

    expect(container.querySelector("canvas")).toBeTruthy();
    expect(container.querySelector('[data-phase="idle"]')).toBeTruthy();
    expect(container.querySelector('[data-variant="framed"]')).toBeTruthy();
    expect(screen.getByText("1024×1024 · Imagen")).toBeTruthy();

    rerender(
      <AiImageReveal
        src="data:image/gif;base64,R0lGODlhAQABAAAAACw="
        alt="极光"
        variant="glass"
        radius="md"
        badge="16:9 · Studio"
        generating
      />,
    );

    expect(container.querySelector('[data-variant="glass"]')).toBeTruthy();
    expect(screen.getByText("16:9 · Studio")).toBeTruthy();
  });
});
