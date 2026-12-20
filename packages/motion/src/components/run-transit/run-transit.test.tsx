import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { RunTransit } from "../../index.js";

afterEach(cleanup);

it("正确渲染起止端点、进度条 ARIA 属性并在完成态显示耗时", async () => {
  const { rerender } = render(
    <RunTransit
      title="客户数据迁移"
      agent={{ id: "migrator", name: "迁移代理" }}
      from={{ code: "Postgres", label: "prod-eu-1" }}
      to={{ code: "Supabase", label: "eu-central-1" }}
      progress={0.42}
      eta={606_000}
      status="running"
    />,
  );
  const bar = screen.getByRole("progressbar");
  expect(bar.getAttribute("aria-valuenow")).toBe("42");
  expect(screen.getByText("10M 06S")).toBeTruthy();

  rerender(
    <RunTransit
      title="客户数据迁移"
      agent={{ id: "migrator", name: "迁移代理" }}
      from={{ code: "Postgres", label: "prod-eu-1" }}
      to={{ code: "Supabase", label: "eu-central-1" }}
      progress={1}
      took={846_000}
      status="done"
    />,
  );
  expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("100");
  expect(await screen.findByText("14M 06S")).toBeTruthy();
});

it("仅在传入 onAction 时渲染动作按钮并正确触发回调", async () => {
  const user = userEvent.setup();
  const onAction = vi.fn<() => void>();
  render(
    <RunTransit
      agent={{ id: "sync", name: "同步代理" }}
      from={{ code: "S3" }}
      to={{ code: "R2" }}
      progress={1.5}
      status="paused"
      labels={{ action: "打开详情" }}
      onAction={onAction}
    />,
  );
  expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("100");
  await user.click(screen.getByRole("button", { name: "打开详情" }));
  expect(onAction).toHaveBeenCalledTimes(1);
});

it("文案与时长格式可经 labels 与 formatDuration 覆盖", () => {
  render(
    <RunTransit
      agent={{ id: "sync", name: "Sync agent" }}
      from={{ code: "S3" }}
      to={{ code: "R2" }}
      progress={0.5}
      eta={90_000}
      formatDuration={(ms) => `${Math.round((ms ?? 0) / 1000)}s`}
      labels={{
        title: "Migration",
        eta: "Left",
        route: (agent, from, to) => `${agent}: ${from} to ${to}`,
        runningAria: (route, pct, eta) => `${route}, ${pct}%, ${eta} left`,
      }}
    />,
  );
  expect(screen.getByText("Migration")).toBeTruthy();
  expect(screen.getByText("Left")).toBeTruthy();
  expect(screen.getByText("90s")).toBeTruthy();
  expect(
    screen.getByRole("progressbar", { name: "Sync agent: S3 to R2, 50%, 90s left" }),
  ).toBeTruthy();
});
