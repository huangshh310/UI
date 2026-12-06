/** Avatar 的行为规约。测试接缝：@matt-ui/ui 的公开入口。 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Avatar } from "../../index.js";

afterEach(cleanup);

describe("Avatar", () => {
  it("图片尚未可用时显示姓名缩写 fallback", () => {
    render(<Avatar name="Grace Hopper" src="/grace.png" />);
    expect(screen.getByText("GH")).toBeTruthy();
  });
});
