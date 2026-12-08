/**
 * Frame 的行为规约。
 * 只覆盖组件自己做出的行为决定；视觉细节与真实浏览器渲染由展示站端到端测试覆盖。
 */
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Frame, FrameFooter, FrameHeader, FramePanel, FrameTitle } from "../../index.js";

afterEach(cleanup);

describe("Frame", () => {
  it("渲染外壳语义结构：header/footer 地标、panel 与标题槽位", () => {
    const { container } = render(
      <Frame>
        <FrameHeader>
          <FrameTitle>标题</FrameTitle>
        </FrameHeader>
        <FramePanel>内容</FramePanel>
        <FrameFooter>底部</FrameFooter>
      </Frame>,
    );

    expect(container.querySelector('[data-slot="frame"]')).toBeTruthy();
    expect(container.querySelector("header")).toBeTruthy();
    expect(container.querySelector("footer")).toBeTruthy();
    expect(container.querySelector('[data-slot="frame-panel"]')?.textContent).toBe("内容");
  });

  it("stacked 时相邻面板共享接缝：合并圆角与上边框的 CSS 出现在容器上", () => {
    const { container } = render(
      <Frame stacked>
        <FramePanel>甲</FramePanel>
        <FramePanel>乙</FramePanel>
      </Frame>,
    );

    const frame = container.querySelector('[data-slot="frame"]') as HTMLElement;
    expect(frame.className).toContain(
      "[data-slot=frame-panel]+[data-slot=frame-panel]]:border-t-0",
    );
  });

  it("dense 时外壳内边距归零，面板负外边距与外边框齐平", () => {
    const { container } = render(
      <Frame dense>
        <FramePanel>内容</FramePanel>
      </Frame>,
    );

    const frame = container.querySelector('[data-slot="frame"]') as HTMLElement;
    expect(frame.className).toContain("p-0");
    expect(frame.className).toContain("-mx-px");
  });

  it("inverse 变体把 panel 背景指向 muted 混合色", () => {
    const { container } = render(
      <Frame variant="inverse">
        <FramePanel>内容</FramePanel>
      </Frame>,
    );

    const frame = container.querySelector('[data-slot="frame"]') as HTMLElement;
    expect(frame.className).toContain("--ui-muted");
    expect(frame.className).toContain("bg-card");
  });

  it("ghost 变体移除外壳边框", () => {
    const { container } = render(
      <Frame variant="ghost">
        <FramePanel>内容</FramePanel>
      </Frame>,
    );

    const frame = container.querySelector('[data-slot="frame"]') as HTMLElement;
    expect(frame.className).toContain("border-transparent");
  });

  it("fit 面板不拉伸铺满；默认面板 grow", () => {
    const { container } = render(
      <Frame>
        <FramePanel>默认</FramePanel>
        <FramePanel fit>收缩</FramePanel>
      </Frame>,
    );

    const panels = container.querySelectorAll('[data-slot="frame-panel"]');
    expect((panels[0] as HTMLElement).className).toContain("grow");
    expect((panels[1] as HTMLElement).className).not.toContain("grow");
  });

  it("spacing 分级写入 data-spacing 属性", () => {
    const { container } = render(
      <Frame spacing="lg">
        <FramePanel>内容</FramePanel>
      </Frame>,
    );

    expect(container.querySelector('[data-slot="frame"]')?.getAttribute("data-spacing")).toBe("lg");
  });
});
