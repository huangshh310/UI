/**
 * AdvancedDataTable 的 CSV 导出序列化工具。
 * 遵循 RFC 4180 转义引号与回车换行，并对公式前缀（=、+、-、@、Tab、CR）做防注入转义。
 */
const FORMULA_PREFIX = /^[=+\-@\t\r]/;

export const escapeCsv = (value: unknown): string => {
  const raw = String(value ?? "");
  const safe = FORMULA_PREFIX.test(raw) ? `'${raw}` : raw;
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

export const buildCsv = <TData extends object>(
  columns: { header: string; accessor?: (row: TData) => unknown }[],
  rows: TData[],
): string => {
  const header = columns.map((col) => escapeCsv(col.header)).join(",");
  const lines = rows.map((row) =>
    columns.map((col) => escapeCsv(col.accessor ? col.accessor(row) : "")).join(","),
  );
  return [header, ...lines].join("\n");
};
