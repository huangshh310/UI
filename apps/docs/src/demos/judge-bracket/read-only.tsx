import { JudgeBracket } from "@matt-ui/ui";
import { COPY_CONTENDERS, COPY_VERDICTS } from "./data";

export default function JudgeBracketReadOnly() {
  return (
    <JudgeBracket
      title="文案复盘"
      task="为导出明细的按钮选择文案"
      data={{ contenders: COPY_CONTENDERS, verdicts: COPY_VERDICTS }}
      judge="内容编辑"
    />
  );
}
