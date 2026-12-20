/** StepperForm 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import {
  StepperField,
  StepperForm,
  StepperInput,
  StepperReview,
  StepperSuccess,
} from "../../index.js";

afterEach(cleanup);

describe("StepperForm", () => {
  it("支持字段校验阻断、跨步推进与完成态展示", async () => {
    const user = userEvent.setup();
    const submitted: string[] = [];

    render(
      <StepperForm
        initialValues={{ name: "" }}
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
});
