/** SetupGuide 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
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

interface OnboardingResponse {
  stages: {
    key: string;
    name: string;
    steps: { key: string; text: string; finished: boolean }[];
  }[];
}

describe("SetupGuide", () => {
  it("按序解锁组内任务，完成后自动折叠并展开下一未完成分组", async () => {
    const user = userEvent.setup();
    const snapshots: string[][] = [];
    const opened: (string | null)[] = [];

    render(
      <SetupGuide
        data={GROUPS}
        onDoneChange={(done) => snapshots.push(done)}
        onOpenGroupChange={(id) => opened.push(id)}
      />,
    );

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
    expect(opened).toEqual(["billing"]);
  });

  it("受控 done 只回调不自行勾选，外部更新后进度同步", async () => {
    const user = userEvent.setup();
    const onDoneChange = vi.fn<(done: string[]) => void>();
    const { rerender } = render(<SetupGuide data={GROUPS} done={[]} onDoneChange={onDoneChange} />);
    await user.click(screen.getByRole("button", { name: "设置工作区名称" }));
    expect(onDoneChange).toHaveBeenCalledWith(["name"]);
    expect(screen.getByText("0/3")).toBeTruthy();

    rerender(<SetupGuide data={GROUPS} done={["name", "invite"]} onDoneChange={onDoneChange} />);
    expect(screen.getByText("2/3")).toBeTruthy();
  });

  it("通过 adapter 转换自有接口数据，labels 覆盖文案，编辑与关闭仅在提供回调时渲染", async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn<() => void>();
    const response: OnboardingResponse = {
      stages: [
        {
          key: "s1",
          name: "Connect",
          steps: [{ key: "repo", text: "Link repository", finished: true }],
        },
      ],
    };
    const { rerender } = render(
      <SetupGuide
        title="Onboarding"
        data={response}
        adapter={(source: OnboardingResponse) =>
          source.stages.map((stage) => ({
            id: stage.key,
            title: stage.name,
            tasks: stage.steps.map((step) => ({
              id: step.key,
              label: step.text,
              done: step.finished,
            })),
          }))
        }
        labels={{ edit: "Edit", count: (done, total) => `${done} of ${total}` }}
        onEdit={onEdit}
      />,
    );
    expect(screen.getByText("1 of 1")).toBeTruthy();
    expect(screen.getByText("Link repository")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Edit" }));
    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("button", { name: "关闭引导" })).toBeNull();

    rerender(<SetupGuide data={GROUPS} />);
    expect(screen.queryByRole("button", { name: "编辑" })).toBeNull();
  });

  it("空、加载与错误态保持标题可见，错误态回调重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<SetupGuide data={[]} labels={{ empty: "清单为空" }} />);
    expect(screen.getByText("清单为空")).toBeTruthy();

    rerender(<SetupGuide status="loading" />);
    expect(screen.getByRole("article", { name: "初始化指南" }).getAttribute("aria-busy")).toBe(
      "true",
    );

    rerender(<SetupGuide status="error" error="清单加载失败" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("清单加载失败");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("受控 minimized 与 openGroup", async () => {
    const user = userEvent.setup();
    const onMinimizedChange = vi.fn<(value: boolean) => void>();
    render(
      <SetupGuide
        data={GROUPS}
        minimized
        onMinimizedChange={onMinimizedChange}
        openGroup="billing"
      />,
    );
    expect(screen.queryByRole("button", { name: "配置工作区" })).toBeNull();
    await user.click(screen.getByRole("button", { name: "展开引导" }));
    expect(onMinimizedChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole("button", { name: "展开引导" })).toBeTruthy();
  });
});
