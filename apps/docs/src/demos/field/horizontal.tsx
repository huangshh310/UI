"use client";

import { Card, CardContent, Field, Input, Textarea } from "@matt-ui/ui";

export default function FieldHorizontalDemo() {
  return (
    <Card className="w-full max-w-lg">
      <CardContent className="flex flex-col gap-4 py-5">
        <Field
          layout="horizontal"
          required
          label="工坊名称"
          description="展示在公开作品集与预约确认页。"
          control={<Input defaultValue="青釉器物工坊" />}
        />
        <Field
          layout="horizontal"
          label="自定义域名"
          control={<Input defaultValue="glaze.studio" />}
        />
        <Field
          layout="horizontal"
          optional
          label="对外简介"
          control={<Textarea rows={2} placeholder="简要介绍擅长器型与开放参观时间…" />}
        />
      </CardContent>
    </Card>
  );
}
