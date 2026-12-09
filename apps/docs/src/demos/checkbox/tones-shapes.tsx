"use client";

import { Checkbox } from "@matt-ui/ui";

export default function CheckboxTonesShapesDemo() {
  return (
    <div className="grid w-full max-w-md grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="flex flex-col gap-3">
        <Checkbox size="sm" defaultChecked label="紧凑规格 · sm" />
        <Checkbox size="md" defaultChecked label="默认规格 · md" />
        <Checkbox size="lg" defaultChecked label="大号规格 · lg" />
      </div>
      <div className="flex flex-col gap-3">
        <Checkbox shape="rounded" tone="primary" defaultChecked label="圆角 · Primary" />
        <Checkbox shape="circle" tone="signal" defaultChecked label="圆形 · Signal" />
        <Checkbox shape="square" tone="destructive" defaultChecked label="直角 · Destructive" />
      </div>
    </div>
  );
}
