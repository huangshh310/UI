"use client";

import { Field, Textarea } from "@matt-ui/ui";
import { useState } from "react";

const MAX_LEN = 120;

export default function FieldLiveValidationDemo() {
  const [bio, setBio] = useState("专注天然草木灰釉与极简日用器型研究。");
  const overLimit = bio.length > MAX_LEN;

  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <Field
        label="创作者简介"
        description={`支持中英文与标点，建议控制在 ${MAX_LEN} 字以内（当前 ${bio.length}/${MAX_LEN}）。`}
        error={overLimit ? `已超出 ${bio.length - MAX_LEN} 个字符，请精简文案` : undefined}
        control={
          <Textarea
            rows={3}
            value={bio}
            onChange={(event) => setBio(event.target.value)}
            placeholder="写下你的创作方向…"
          />
        }
      />
    </div>
  );
}
