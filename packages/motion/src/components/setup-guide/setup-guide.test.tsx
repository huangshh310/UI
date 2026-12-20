/** SetupGuide 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { SetupGuide, type SetupGroup } from "../../index.js";

afterEach(cleanup);

const GROUPS: SetupGroup[] = [
  {
    id: "workspace",
    title: "配置工作区",
    tasks: [
      { id: "name", label: "设置工作区名称" },
      { id: "invite", label: "邀请团队成员" },
    ],
  },
  {
    id: "billing",
    title: "设置账单",
    tasks: [{ id: "card", label: "绑定付款方式" }],
  },
];

describe("SetupGuide", () => {
  it("按序解锁组内任务，完成后自动折叠并展开下一未完成分组", async () => {
    const user = userEvent.setup();
    const snapshots: string[][] = [];

    render(<SetupGuide groups={GROUPS} onChange={(done) => snapshots.push(done)} />);

    const panel = screen.getByRole("article", { name: "初始化指南" });
    expect(within(panel).getByText("0/3")).toBeTruthy();

    const inviteBtn = within(panel).getByRole("button", {
      name: "邀请团队成员",
    }) as HTMLButtonElement;
    expect(inviteBtn.disabled).toBe(true);

    await user.click(within(panel).getByRole("button", { name: "设置工作区名称" }));
    expect(inviteBtn.disabled).toBe(false);
    expect(within(panel).getByText("1/3")).toBeTruthy();

    await user.click(inviteBtn);
    expect(within(panel).getByText("2/3")).toBeTruthy();
    expect(within(panel).getByRole("button", { name: "绑定付款方式" })).toBeTruthy();
    expect(snapshots.at(-1)).toEqual(["name", "invite"]);
  });
});
