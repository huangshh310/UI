/** Fieldset 的行为规约。测试接缝：@matt-ui/ui 的公开入口。 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Fieldset, Input } from "../../index.js";

afterEach(cleanup);

describe("Fieldset", () => {
  it("把相关控制件放入以 legend 命名的 group，禁用状态传给内部控制件", () => {
    render(
      <Fieldset legend="通知偏好" disabled>
        <Input aria-label="邮箱" />
      </Fieldset>,
    );
    const group = screen.getByRole("group", { name: "通知偏好" });
    expect(group).toBeTruthy();
    expect(group.getAttribute("disabled")).not.toBeNull();
  });
});
