"use client";

/**
 * 示例：可交互行——点击行切换选中态，行内嵌数量输入不触发行选择。
 */
import { useState } from "react";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@matt-ui/ui";

interface PurchaseItem {
  id: string;
  name: string;
  unitPrice: number;
  quantity: number;
}

const INITIAL_ITEMS: PurchaseItem[] = [
  { id: "SKU-1102", name: "降噪头戴耳机", unitPrice: 1299, quantity: 2 },
  { id: "SKU-2230", name: "机械键盘 87 键", unitPrice: 649, quantity: 1 },
  { id: "SKU-3358", name: "4K 便携显示器", unitPrice: 1899, quantity: 1 },
  { id: "SKU-4411", name: "人体工学椅", unitPrice: 2499, quantity: 1 },
];

const PurchaseRow = ({
  item,
  selected,
  onToggle,
  onQuantityChange,
}: {
  item: PurchaseItem;
  selected: boolean;
  onToggle: () => void;
  onQuantityChange: (quantity: number) => void;
}) => (
  <TableRow
    interactive
    data-state={selected ? "selected" : undefined}
    aria-selected={selected}
    onClick={onToggle}
  >
    <TableCell className="font-mono text-xs">{item.id}</TableCell>
    <TableCell>{item.name}</TableCell>
    <TableCell>
      <input
        type="number"
        min={1}
        value={item.quantity}
        aria-label={`${item.name}数量`}
        onClick={(event) => event.stopPropagation()}
        onChange={(event) => onQuantityChange(Number(event.target.value) || 1)}
        className="h-6 w-14 appearance-none rounded-md border border-solid border-input bg-background px-1.5 text-center font-sans text-xs tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
    </TableCell>
    <TableCell className="text-right font-medium tabular-nums">
      ¥{(item.unitPrice * item.quantity).toLocaleString("zh-CN")}
    </TableCell>
  </TableRow>
);

export default function TableInteractiveRowsDemo() {
  const [items, setItems] = useState(INITIAL_ITEMS);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <div className="flex w-full max-w-xl flex-col gap-2.5">
      <Table aria-label="采购清单">
        <TableCaption>点击行选中条目；直接编辑数量列不会影响选中状态。</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>货号</TableHead>
            <TableHead>商品</TableHead>
            <TableHead>数量</TableHead>
            <TableHead className="text-right">小计</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <PurchaseRow
              key={item.id}
              item={item}
              selected={selectedId === item.id}
              onToggle={() => setSelectedId(selectedId === item.id ? null : item.id)}
              onQuantityChange={(quantity) =>
                setItems((prev) =>
                  prev.map((entry) =>
                    entry.id === item.id ? { ...entry, quantity: Math.max(1, quantity) } : entry,
                  ),
                )
              }
            />
          ))}
        </TableBody>
      </Table>
      <p className="text-xs text-muted-foreground">
        {selectedId ? `已选中 ${selectedId}，再次点击可取消。` : "尚未选中任何条目。"}
      </p>
    </div>
  );
}
