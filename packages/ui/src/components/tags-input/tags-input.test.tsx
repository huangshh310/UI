/**
 * TagsInput 的行为规约。
 * 测试接缝：@matt-ui/ui 的公开入口。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TagsInput } from "../../index.js";

afterEach(cleanup);

describe("TagsInput", () => {
  it("Enter 或逗号添加标签，拒绝重复，退格与移除按钮可删除标签", async () => {
    const onValueChange = vi.fn<(value: string[]) => void>();
    const onTagReject = vi.fn<() => void>();
    render(
      <TagsInput
        label="技能"
        defaultValue={["react"]}
        onValueChange={onValueChange}
        onTagReject={onTagReject}
      />,
    );
    const input = screen.getByRole("textbox", { name: "技能" });

    await userEvent.type(input, "typescript{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith(["react", "typescript"]);
    expect((input as HTMLInputElement).value).toBe("");

    await userEvent.type(input, "vue,");
    expect(onValueChange).toHaveBeenLastCalledWith(["react", "typescript", "vue"]);

    await userEvent.type(input, "react{Enter}");
    expect(onTagReject).toHaveBeenCalled();
    expect(onValueChange).toHaveBeenLastCalledWith(["react", "typescript", "vue"]);

    await userEvent.clear(input);
    await userEvent.keyboard("{Backspace}");
    expect(onValueChange).toHaveBeenLastCalledWith(["react", "typescript"]);

    await userEvent.click(screen.getByRole("button", { name: "移除标签 typescript" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["react"]);
  });
});

it("达到数量上限时给出可见反馈，删除标签或继续输入后清除反馈", async () => {
  render(<TagsInput label="技能" defaultValue={["react"]} max={1} />);
  const input = screen.getByRole("textbox", { name: "技能" });

  await userEvent.type(input, "typescript{Enter}");
  expect(screen.getByRole("alert").textContent).toBe("最多添加 1 个标签");
  expect(input.getAttribute("aria-invalid")).toBe("true");

  await userEvent.type(input, "x");
  expect(screen.queryByRole("alert")).toBeNull();

  await userEvent.click(screen.getByRole("button", { name: "移除标签 react" }));
  expect(screen.queryByRole("alert")).toBeNull();
});

it("受控模式只回调新值，由使用者回写 value", async () => {
  const onValueChange = vi.fn<(value: string[]) => void>();
  const { rerender } = render(
    <TagsInput label="技能" value={["react"]} onValueChange={onValueChange} />,
  );
  const input = screen.getByRole("textbox", { name: "技能" });

  await userEvent.type(input, "vue{Enter}");
  expect(onValueChange).toHaveBeenLastCalledWith(["react", "vue"]);
  expect(screen.queryByText("vue")).toBeNull();

  rerender(<TagsInput label="技能" value={["react", "vue"]} onValueChange={onValueChange} />);
  expect(screen.getByText("vue")).toBeTruthy();
});

it("labels 覆盖占位、移除、清空与拒绝反馈文案", async () => {
  render(
    <TagsInput
      label="Skills"
      defaultValue={["react"]}
      max={1}
      clearable
      labels={{
        removeTag: (tag) => `Remove ${tag}`,
        clearAll: "Clear all",
        maxReached: (max) => `Up to ${max} tags`,
      }}
    />,
  );
  expect(screen.getByRole("button", { name: "Remove react" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Clear all" })).toBeTruthy();

  await userEvent.type(screen.getByRole("textbox", { name: "Skills" }), "vue{Enter}");
  expect(screen.getByRole("alert").textContent).toBe("Up to 1 tags");
});
