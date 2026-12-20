"use client";

/**
 * 示例：Field 在 Form 内完成标签关联、描述与提交校验。
 */
import { Button, Field, Form, Input } from "@matt-ui/ui";

const FieldBasic = () => (
  <Form onFormSubmit={(values) => console.log(values)} className="max-w-sm">
    <Field
      name="username"
      label="用户名"
      description="至少 3 个字符，将展示在个人主页"
      required
      control={<Input placeholder="输入用户名" />}
      validate={(value) => (String(value ?? "").trim().length < 3 ? "用户名至少 3 个字符" : null)}
    />
    <Button type="submit">保存</Button>
  </Form>
);

export default FieldBasic;
