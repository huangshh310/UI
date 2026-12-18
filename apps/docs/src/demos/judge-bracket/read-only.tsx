import { JudgeBracket, type Contender, type JudgeVerdict } from "@matt-ui/ui";

const labels = [
  "立即获取",
  "下载报表",
  "保存文件",
  "导出数据",
  "导出为表格",
  "开始下载",
  "生成报表",
  "导出明细",
  "下载 CSV",
  "另存为",
  "导出 CSV",
  "获取副本",
  "下载明细",
  "保存结果",
  "导出明细 CSV",
  "打包下载",
];

const contenders: Contender[] = labels.map((label, index) => ({
  id: String(index),
  name: `文案 ${index + 1}`,
  meta: `${label.length} 个字符`,
  output: label,
}));

const verdicts: Record<string, JudgeVerdict> = {
  "0:0": { winner: "1", reason: "说清了要下载的内容。" },
  "0:1": { winner: "3", reason: "指明了导出数据的动作。" },
  "0:2": { winner: "4", reason: "提前说明结果是表格。" },
  "0:3": { winner: "7", reason: "符合导出已有明细的操作。" },
  "0:4": { winner: "8", reason: "指明下载文件的格式。" },
  "0:5": { winner: "10", reason: "清楚说明导出格式。" },
  "0:6": { winner: "12", reason: "比泛指结果更精确。" },
  "0:7": { winner: "14", reason: "只导出一个文件，无需打包。" },
  "1:0": { winner: "1", reason: "报表比数据更具体。" },
  "1:1": { winner: "7", reason: "突出了用户正在查看的明细。" },
  "1:2": { winner: "10", reason: "与当前工具栏的导出命令一致。" },
  "1:3": { winner: "14", reason: "同时指明导出范围和格式。" },
  "2:0": { winner: "7", reason: "导出的只有明细，不包括汇总。" },
  "2:1": { winner: "14", reason: "在格式之外也交代了文件内容。" },
  "3:0": { winner: "14", reason: "按钮仍能在一行内显示，并明确说明将导出 CSV 格式的明细。" },
};

export function JudgeBracketReadOnly() {
  return (
    <JudgeBracket
      title="文案复盘"
      task="为导出明细的按钮选择文案"
      contenders={contenders}
      verdicts={verdicts}
      judge="内容编辑"
    />
  );
}
