/**
 * Cascader 的页脚命令区、inline 模式、受控状态与 RTL 的行为规约。
 * 测试接缝：@matt-ui/ui 的公开入口。
 */
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Cascader, type CascaderNode } from "../../index.js";

const ATTRIBUTES: CascaderNode[] = [
  { value: "record-id", label: "记录 ID" },
  {
    value: "person",
    label: "人员",
    children: [
      { value: "person.name", label: "姓名" },
      { value: "person.email", label: "邮箱" },
    ],
  },
  { value: "created-at", label: "创建时间" },
];

afterEach(cleanup);

describe("Cascader 页脚命令区", () => {
  it("footerActions 渲染为 menu，命令点击执行并关闭面板", async () => {
    const onSelect = vi.fn<() => void>();
    render(
      <Cascader
        label="属性"
        items={ATTRIBUTES}
        footerActions={[{ value: "reset", label: "重置列", onSelect }]}
      />,
    );

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    await screen.findAllByRole("option");
    const menu = screen.getByRole("menu");
    expect(menu).toBeTruthy();

    await userEvent.click(screen.getByRole("menuitem", { name: /重置列/ }));
    expect(onSelect).toHaveBeenCalled();
    // 命令执行后面板关闭
    await waitFor(() => expect(screen.queryAllByRole("option")).toHaveLength(0));
  });

  it("带子菜单的命令打开浮出层，子命令同样可执行", async () => {
    const onSub = vi.fn<() => void>();
    render(
      <Cascader
        label="属性"
        items={ATTRIBUTES}
        footerActions={[
          {
            value: "more",
            label: "更多操作",
            items: [{ value: "export", label: "导出", onSelect: onSub }],
          },
        ]}
      />,
    );

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    await screen.findAllByRole("option");
    await userEvent.click(screen.getByRole("menuitem", { name: /更多操作/ }));

    expect(await screen.findByRole("menuitem", { name: /导出/ })).toBeTruthy();
    await userEvent.click(screen.getByRole("menuitem", { name: /导出/ }));
    expect(onSub).toHaveBeenCalled();
  });

  it("禁用命令不执行", async () => {
    const onSelect = vi.fn<() => void>();
    render(
      <Cascader
        label="属性"
        items={ATTRIBUTES}
        footerActions={[{ value: "x", label: "禁用命令", disabled: true, onSelect }]}
      />,
    );

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    await screen.findAllByRole("option");
    await userEvent.click(screen.getByRole("menuitem", { name: /禁用命令/ }));
    expect(onSelect).not.toHaveBeenCalled();
  });
});

describe("Cascader inline 模式", () => {
  it("inline 不渲染触发器，面板常驻可见", async () => {
    render(<Cascader label="属性" items={ATTRIBUTES} inline />);

    // 没有触发器角色的 combobox 表面；行直接可见
    expect(await screen.findByRole("option", { name: /人员/ })).toBeTruthy();
    expect(screen.queryByRole("combobox", { name: "属性" })).toBeNull();
  });

  it("inline 点击叶子提交后面板保持打开", async () => {
    const onValueChange = vi.fn<() => void>();
    render(<Cascader label="属性" items={ATTRIBUTES} inline onValueChange={onValueChange} />);

    await userEvent.click(await screen.findByRole("option", { name: /记录 ID/ }));
    expect(onValueChange).toHaveBeenCalledWith(
      "record-id",
      expect.objectContaining({ reason: "select" }),
    );
    // 行仍然可见，面板没有关闭一说
    expect(screen.getByRole("option", { name: /人员/ })).toBeTruthy();
  });
});

/** 受控 open fixture：外部按钮驱动开合 */
function ControlledOpen() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        外部打开
      </button>
      <Cascader label="属性" items={ATTRIBUTES} open={open} onOpenChange={setOpen} />
    </>
  );
}

/** 受控 inputValue fixture：外部按钮驱动查询词 */
function ControlledInput() {
  const [inputValue, setInputValue] = useState("");
  return (
    <>
      <button type="button" onClick={() => setInputValue("创建")}>
        填入查询
      </button>
      <Cascader
        label="属性"
        items={ATTRIBUTES}
        inputValue={inputValue}
        onInputValueChange={setInputValue}
        open
      />
    </>
  );
}

describe("Cascader 受控状态", () => {
  it("受控 open：外部状态决定面板开合", async () => {
    render(<ControlledOpen />);

    expect(screen.queryAllByRole("option")).toHaveLength(0);
    await userEvent.click(screen.getByRole("button", { name: "外部打开" }));
    expect(await screen.findByRole("option", { name: /人员/ })).toBeTruthy();
  });

  it("受控 inputValue：外部驱动查询词过滤", async () => {
    render(<ControlledInput />);

    await screen.findByRole("option", { name: /人员/ });
    await userEvent.click(screen.getByRole("button", { name: "填入查询" }));
    await waitFor(() => {
      const options = screen.queryAllByRole("option");
      expect(options).toHaveLength(1);
      expect(options[0]!.textContent).toContain("创建时间");
    });
  });

  it("受控 path：外部驱动初始下钻层级", async () => {
    render(<Cascader label="属性" items={ATTRIBUTES} path={["person"]} defaultOpen />);

    // 直接停在人员层
    expect(await screen.findByRole("option", { name: /姓名/ })).toBeTruthy();
    expect(screen.queryByRole("option", { name: /记录 ID/ })).toBeNull();
  });
});

describe("Cascader RTL", () => {
  it("RTL 下左箭头是前进键：进入高亮分支", async () => {
    render(
      <div dir="rtl">
        <Cascader label="属性" items={ATTRIBUTES} />
      </div>,
    );

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    const input = await screen.findByRole("combobox", { name: /搜索/ });
    await screen.findAllByRole("option");
    await waitFor(() => expect(document.activeElement).toBe(input));
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    // RTL：逻辑前进键镜像为左箭头
    await userEvent.keyboard("{ArrowLeft}");
    expect(await screen.findByRole("option", { name: /姓名/ })).toBeTruthy();
  });

  it("RTL 下键盘提示文本按镜像方向渲染", async () => {
    render(
      <div dir="rtl">
        <Cascader label="属性" items={ATTRIBUTES} />
      </div>,
    );

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    await screen.findAllByRole("option");
    // drill 模式 RTL 提示：左箭头进入分支，右箭头返回
    await waitFor(() => {
      const hint = document.querySelector("[data-slot='cascader-input-row'] .sr-only");
      expect(hint?.textContent).toContain("左方向键进入分支");
    });
  });

  it("LTR 下键盘提示文本按默认方向渲染", async () => {
    render(<Cascader label="属性" items={ATTRIBUTES} />);

    await userEvent.click(screen.getByRole("combobox", { name: "属性" }));
    await screen.findAllByRole("option");
    const hint = document.querySelector("[data-slot='cascader-input-row'] .sr-only");
    expect(hint?.textContent).toContain("右方向键进入分支");
  });
});
