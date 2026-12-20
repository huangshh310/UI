/** StepperForm 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { useState } from "react";
import {
  StepperField,
  StepperForm,
  StepperInput,
  StepperReview,
  StepperSuccess,
  StepperTags,
  type StepperStepConfig,
} from "../../index.js";

afterEach(cleanup);

describe("StepperForm", () => {
  it("支持字段校验阻断、跨步推进与完成态展示", async () => {
    const user = userEvent.setup();
    const submitted: string[] = [];

    render(
      <StepperForm
        defaultValues={{ name: "" }}
        onComplete={(v) => {
          submitted.push(v.name);
        }}
        success={(v, reset) => <StepperSuccess title={`${v.name} 已就绪`} onAction={reset} />}
        steps={[
          {
            id: "ws",
            title: "工作区",
            heading: "命名工作区",
            validate: (v) => (!v.name.trim() ? { name: "请填写工作区名称" } : undefined),
            render: ({ values, setValues, errors }) => (
              <StepperField name="name" label="工作区名称" error={errors.name}>
                <StepperInput
                  value={values.name}
                  onChange={(e) => setValues({ name: e.target.value })}
                />
              </StepperField>
            ),
          },
          {
            id: "review",
            title: "确认",
            heading: "核对信息",
            render: ({ values, goTo }) => (
              <StepperReview
                rows={[{ label: "工作区", value: values.name, step: 0 }]}
                onEdit={goTo}
              />
            ),
          },
        ]}
      />,
    );

    const card = screen.getByRole("article", { name: "多步骤表单" });
    await user.click(within(card).getByRole("button", { name: "继续" }));
    expect(within(card).getByText("请填写工作区名称")).toBeTruthy();

    await user.type(within(card).getByLabelText("工作区名称"), "Northwind");
    await user.click(within(card).getByRole("button", { name: "继续" }));
    expect(await within(card).findByText("核对信息")).toBeTruthy();

    await user.click(within(card).getByRole("button", { name: "完成创建" }));
    expect(submitted).toEqual(["Northwind"]);
    expect(await within(card).findByText("Northwind 已就绪")).toBeTruthy();
  });

  it("受控的步骤与表单值只上报变化，由使用者回写", async () => {
    const user = userEvent.setup();
    const steps: StepperStepConfig<{ name: string }>[] = [
      {
        id: "a",
        title: "第一步",
        render: ({ values, setValues }) => (
          <StepperField name="name" label="名称">
            <StepperInput
              value={values.name}
              onChange={(e) => setValues({ name: e.target.value })}
            />
          </StepperField>
        ),
      },
      { id: "b", title: "第二步", heading: "第二步内容", render: () => null },
    ];
    const stepCalls: number[] = [];
    const valueCalls: string[] = [];
    const Controlled = () => {
      const [values, setValues] = useState({ name: "初始" });
      return (
        <StepperForm
          steps={steps}
          step={0}
          onStepChange={(next) => stepCalls.push(next)}
          values={values}
          defaultValues={{ name: "" }}
          onValuesChange={(next) => {
            valueCalls.push(next.name);
            setValues(next);
          }}
        />
      );
    };
    render(<Controlled />);
    const card = screen.getByRole("article", { name: "多步骤表单" });
    await user.type(within(card).getByLabelText("名称"), "X");
    expect(valueCalls).toEqual(["初始X"]);
    expect((within(card).getByLabelText("名称") as HTMLInputElement).value).toBe("初始X");
    await user.click(within(card).getByRole("button", { name: "继续" }));
    expect(stepCalls).toEqual([1]);
    expect(within(card).queryByText("第二步内容")).toBeNull();
  });

  it("labels 覆盖内部文案，disabled 禁用导航按钮", () => {
    render(
      <StepperForm
        title="创建项目"
        disabled
        defaultValues={{}}
        defaultStep={1}
        labels={{ back: "Back", submit: "Create" }}
        steps={[
          { id: "a", title: "A", render: () => null },
          { id: "b", title: "B", render: () => null },
        ]}
      />,
    );
    const card = screen.getByRole("article", { name: "创建项目" });
    expect(within(card).getByRole("button", { name: "Back" })).toHaveProperty("disabled", true);
    expect(within(card).getByRole("button", { name: "Create" })).toHaveProperty("disabled", true);
  });

  it("StepperTags 默认校验邮箱并支持 labels 覆盖提示", async () => {
    const user = userEvent.setup();
    const changes: string[][] = [];
    render(
      <StepperTags
        value={["a@b.co"]}
        onChange={(next) => changes.push(next)}
        labels={{ input: "成员邮箱", invalid: "Invalid email", remove: (item) => `Remove ${item}` }}
      />,
    );
    await user.type(screen.getByRole("textbox", { name: "成员邮箱" }), "oops{Enter}");
    expect(screen.getByRole("alert").textContent).toBe("Invalid email");
    await user.click(screen.getByRole("button", { name: "Remove a@b.co" }));
    expect(changes).toEqual([[]]);
  });
});
