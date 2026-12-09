"use client";

import { Field, Input } from "@matt-ui/ui";

export default function FieldStatesDemo() {
  return (
    <div className="grid w-full max-w-lg grid-cols-1 gap-4 sm:grid-cols-2">
      <Field
        required
        label="作者署名"
        description="将印刷在展览导览手册中。"
        control={<Input defaultValue="林澈" />}
      />
      <Field
        optional
        label="备用联络方式"
        description="仅在档期临时调整时通知。"
        control={<Input placeholder="微信号或邮箱" />}
      />
      <Field
        label="专属短链"
        error="该短链已被其他驻留项目占用"
        control={<Input defaultValue="autumn-kiln" />}
      />
      <Field
        disabled
        label="分配窑位编号"
        description="由空间管理员自动分配，不可修改。"
        control={<Input defaultValue="KILN-03B" />}
      />
    </div>
  );
}
