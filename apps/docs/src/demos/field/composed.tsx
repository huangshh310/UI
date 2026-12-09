"use client";

import { Button, Card, CardContent, Field, Form, Input, Select, Textarea } from "@matt-ui/ui";
import { useState } from "react";

const TRACKS = [
  { value: "ceramic", label: "陶艺器物" },
  { value: "glass", label: "吹制玻璃" },
  { value: "photo", label: "银盐摄影" },
];

const validateTitle = (value: unknown) =>
  String(value ?? "").trim().length < 2 ? "作品标题至少 2 个字" : null;

export default function FieldComposedDemo() {
  const [track, setTrack] = useState<string | null>("ceramic");
  const [submitted, setSubmitted] = useState<string | null>(null);

  const handleSubmit = (values: Record<string, unknown>) => {
    const title = String(values.title ?? "").trim();
    if (title.length >= 2) setSubmitted(`已收到投稿：《${title}》`);
  };

  return (
    <Card className="w-full max-w-md">
      <CardContent className="py-5">
        <Form onFormSubmit={handleSubmit}>
          <Field
            name="title"
            required
            label="作品标题"
            validate={validateTitle}
            control={<Input placeholder="例如：雨后青灰茶则" />}
          />
          <Field
            label="媒介方向"
            control={
              <Select
                aria-label="媒介方向"
                options={TRACKS}
                value={track}
                onValueChange={setTrack}
              />
            }
          />
          <Field
            name="note"
            optional
            label="创作手记"
            control={<Textarea rows={2} placeholder="记录釉料配方、尺寸或陈列建议…" />}
          />
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-xs text-muted-foreground">
              {submitted ?? "提交前自动校验必填项"}
            </span>
            <Button type="submit" size="sm" variant="signal">
              提交作品
            </Button>
          </div>
        </Form>
      </CardContent>
    </Card>
  );
}
