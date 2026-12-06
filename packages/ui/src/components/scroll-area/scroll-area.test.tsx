/** ScrollArea 的行为规约。测试接缝：@matt-ui/ui 的公开入口。 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ScrollArea } from "../../index.js";

afterEach(cleanup);

describe("ScrollArea", () => {
  it("渲染滚动视口与垂直滚动条，并应用固定高度", () => {
    render(
      <ScrollArea height={120}>
        <p>很长的内容</p>
      </ScrollArea>,
    );
    expect(screen.getByText("很长的内容")).toBeTruthy();
    expect(document.querySelector('[data-slot="scroll-area"]')?.getAttribute("style")).toContain(
      "height: 120px",
    );
  });
});
