/** Autocomplete 的行为规约。测试接缝：@matt-ui/ui 的公开入口。 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Autocomplete, type AutocompleteOption } from "../../index.js";

afterEach(cleanup);

const FRUITS: AutocompleteOption[] = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
];

describe("Autocomplete", () => {
  it("输入关键词过滤建议，选择建议后回填输入文本", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(value: string) => void>();
    render(<Autocomplete aria-label="搜索水果" options={FRUITS} onValueChange={onValueChange} />);

    const input = screen.getByRole("combobox", { name: "搜索水果" });
    await user.type(input, "app");
    expect(screen.queryByText("Banana")).toBeNull();
    await user.click(await screen.findByText("Apple"));
    expect(input).toHaveProperty("value", "Apple");
    expect(onValueChange).toHaveBeenLastCalledWith("Apple");
  });

  it("受控 value 由外部决定输入文本，并在输入时回调新值", async () => {
    const user = userEvent.setup();
    const seen: string[] = [];
    const Controlled = () => {
      const [value, setValue] = useState("Ban");
      return (
        <Autocomplete
          aria-label="搜索水果"
          options={FRUITS}
          value={value}
          onValueChange={(next) => {
            seen.push(next);
            setValue(next.toUpperCase());
          }}
        />
      );
    };
    render(<Controlled />);
    const input = screen.getByRole("combobox", { name: "搜索水果" });
    expect(input).toHaveProperty("value", "Ban");
    await user.type(input, "a");
    expect(seen.at(-1)).toBe("Bana");
    expect(input).toHaveProperty("value", "BANA");
  });

  it("labels 覆盖空态与清除按钮文案，open 受控时回调展开变化", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn<(open: boolean) => void>();
    render(
      <Autocomplete
        aria-label="搜索水果"
        options={FRUITS}
        defaultValue="zzz"
        open
        onOpenChange={onOpenChange}
        labels={{ empty: "No fruit", clear: "Clear fruit" }}
      />,
    );
    expect(await screen.findByText("No fruit")).toBeTruthy();
    expect(screen.getByLabelText("Clear fruit").getAttribute("data-slot")).toBe(
      "autocomplete-clear",
    );
    screen.getByLabelText("搜索水果").focus();
    await user.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByText("No fruit")).toBeTruthy();
  });

  it("错误提示以 role=alert 关联到输入框", () => {
    render(<Autocomplete label="水果" options={FRUITS} required error="请输入水果" />);
    const input = screen.getByRole("combobox", { name: "水果" });
    expect(screen.getByRole("alert").textContent).toBe("请输入水果");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.getAttribute("aria-describedby")).toBe(screen.getByRole("alert").id);
  });
});
