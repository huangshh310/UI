/** Autocomplete 的行为规约。测试接缝：@matt-ui/ui 的公开入口。 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Autocomplete } from "../../index.js";

afterEach(cleanup);

describe("Autocomplete", () => {
  it("输入关键词过滤建议，选择建议后回填输入文本", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(value: string) => void>();
    render(
      <Autocomplete
        aria-label="搜索水果"
        options={[
          { value: "apple", label: "Apple" },
          { value: "banana", label: "Banana" },
        ]}
        onValueChange={onValueChange}
      />,
    );

    const input = screen.getByRole("combobox", { name: "搜索水果" });
    await user.type(input, "app");
    expect(screen.queryByText("Banana")).toBeNull();
    await user.click(await screen.findByText("Apple"));
    expect(input).toHaveProperty("value", "Apple");
    expect(onValueChange).toHaveBeenCalled();
  });
});
