import { cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { StaggeredList } from "../../index.js";

afterEach(cleanup);

describe("StaggeredList", () => {
  it("按序渲染全部子条目并保持完整语义结构与 data-slot", () => {
    const { container } = render(
      <StaggeredList>
        <div>条目一</div>
        <div>条目二</div>
        <div>条目三</div>
      </StaggeredList>,
    );

    expect(screen.getByText("条目一")).toBeTruthy();
    expect(screen.getByText("条目二")).toBeTruthy();
    expect(screen.getByText("条目三")).toBeTruthy();
    expect(container.querySelectorAll('[data-slot="staggered-list-item"]')).toHaveLength(3);
  });

  it("透传 variant 与 layout 数据属性并在子项增删时同步更新 DOM", () => {
    const { container, rerender } = render(
      <StaggeredList variant="slide-left" distance={16} staggerMs={60} layout>
        <div key="a">规划</div>
        <div key="b">开发</div>
      </StaggeredList>,
    );

    const root = container.querySelector('[data-slot="staggered-list"]');
    expect(root?.getAttribute("data-variant")).toBe("slide-left");
    expect(root?.getAttribute("data-layout")).toBe("true");
    expect(screen.getByText("规划")).toBeTruthy();

    rerender(
      <StaggeredList variant="scale" layout={false}>
        <div key="b">开发</div>
        <div key="c">发布</div>
      </StaggeredList>,
    );
    expect(root?.getAttribute("data-variant")).toBe("scale");
    expect(root?.getAttribute("data-layout")).toBe("false");
    expect(screen.getByText("发布")).toBeTruthy();
  });

  it("透传原生容器属性、样式与 ref，且不将自定义属性泄漏到 DOM", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <StaggeredList
        ref={ref}
        id="task-stagger"
        aria-label="发布步骤列表"
        className="custom-list"
        style={{ maxWidth: "24rem" }}
        staggerMs={80}
        distance={20}
        maxDelayMs={400}
        revealOnScroll={false}
        animateOnMount
      >
        <div>步骤 A</div>
      </StaggeredList>,
    );

    const root = container.querySelector('[data-slot="staggered-list"]');
    expect(root).toBeInstanceOf(HTMLDivElement);
    expect(ref.current).toBe(root);
    expect(root?.getAttribute("id")).toBe("task-stagger");
    expect(root?.getAttribute("aria-label")).toBe("发布步骤列表");
    expect(root?.className).toContain("custom-list");
    expect((root as HTMLElement).style.maxWidth).toBe("24rem");
    expect(root?.hasAttribute("staggerMs")).toBe(false);
    expect(root?.hasAttribute("distance")).toBe(false);
    expect(root?.hasAttribute("maxDelayMs")).toBe(false);
    expect(root?.hasAttribute("revealOnScroll")).toBe(false);
    expect(root?.hasAttribute("animateOnMount")).toBe(false);
  });
});
