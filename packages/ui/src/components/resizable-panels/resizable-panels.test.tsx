import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { ResizablePanels } from "../../index.js";

beforeAll(() => {
  if (typeof Element !== "undefined" && !Element.prototype.getAnimations) {
    Element.prototype.getAnimations = () => [];
  }
});

afterEach(cleanup);

describe("ResizablePanels", () => {
  it("渲染分栏面板与可聚焦分隔手柄并支持键盘方向键调整比例", async () => {
    const user = userEvent.setup();
    render(
      <ResizablePanels
        panels={[
          { id: "left", defaultSize: 35, minSize: 20, content: <div>左侧目录</div> },
          { id: "right", defaultSize: 65, minSize: 30, content: <div>右侧画布</div> },
        ]}
      />,
    );

    expect(screen.getByText("左侧目录")).toBeTruthy();
    expect(screen.getByText("右侧画布")).toBeTruthy();
    const handle = screen.getByRole("separator");
    expect(handle.getAttribute("aria-orientation")).toBe("vertical");

    const before = handle.getAttribute("aria-valuenow");
    handle.focus();
    await user.keyboard("{ArrowRight}");
    expect(handle.getAttribute("aria-valuenow")).not.toBe(before);
  });

  it("支持垂直分栏与 line / dots 手柄风格", () => {
    const { container } = render(
      <ResizablePanels
        orientation="vertical"
        variant="flush"
        handleStyle="line"
        panels={[
          { id: "top", defaultSize: 60, content: <div>编辑区</div> },
          { id: "bottom", defaultSize: 40, content: <div>终端输出</div> },
        ]}
      />,
    );

    const root = container.firstElementChild;
    expect(root?.getAttribute("data-variant")).toBe("flush");
    expect(root?.getAttribute("data-handle-style")).toBe("line");
    expect(screen.getByRole("separator").getAttribute("aria-orientation")).toBe("horizontal");
  });

  it("受控 layout 由外部驱动，键盘调整只回调不自行改变", async () => {
    const user = userEvent.setup();
    const onLayoutChange = vi.fn<(layout: number[]) => void>();
    const panels = [
      { id: "a", minSize: 10, content: <div>A</div> },
      { id: "b", minSize: 10, content: <div>B</div> },
    ];
    const { container, rerender } = render(
      <ResizablePanels panels={panels} layout={[40, 60]} onLayoutChange={onLayoutChange} />,
    );
    const first = () =>
      container.querySelector<HTMLElement>("#a")?.style.getPropertyValue("--resizable-panel-size");
    await waitFor(() => expect(first()).toBe("40%"));

    screen.getByRole("separator").focus();
    await user.keyboard("{ArrowRight}");
    expect(onLayoutChange.mock.calls.at(-1)?.[0]).toEqual([45, 55]);
    expect(first()).toBe("40%");

    rerender(<ResizablePanels panels={panels} layout={[70, 30]} onLayoutChange={onLayoutChange} />);
    await waitFor(() => expect(first()).toBe("70%"));
  });

  it("defaultLayout 作为非受控初值，labels 覆盖手柄名称", async () => {
    const { container } = render(
      <ResizablePanels
        defaultLayout={[25, 75]}
        labels={{ handle: (index) => `分隔条 ${index + 1}` }}
        panels={[
          { id: "a", content: <div>A</div> },
          { id: "b", content: <div>B</div> },
        ]}
      />,
    );
    expect(screen.getByRole("separator", { name: "分隔条 1" })).toBeTruthy();
    await waitFor(() =>
      expect(
        container
          .querySelector<HTMLElement>("#a")
          ?.style.getPropertyValue("--resizable-panel-size"),
      ).toBe("25%"),
    );
  });
});
