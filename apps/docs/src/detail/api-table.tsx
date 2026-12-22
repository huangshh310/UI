/**
 * API 表格：去网格线留白排布组件属性、类型、默认值与说明。
 * React 组件按名称拆为 Props 与 Events 两张表：一行内的名称全部以 on + 大写字母开头即归入 Events。
 */
import { ScrollArea } from "@base-ui/react/scroll-area";
import type { ApiProp } from "@/registry/registry.types";

const HEADERS = ["名称", "类型", "默认值", "说明"];

const EVENT_NAME = /^on[A-Z]/;

const ApiRow = ({ name, type, defaultValue, description: text }: ApiProp) => (
  <tr className="align-top transition-colors duration-(--ui-duration-fast) hover:bg-(--site-stage)/55">
    <td className="rounded-l-xl px-4 py-3.5 font-mono text-[13px] font-medium text-foreground">
      {name}
    </td>
    <td className="px-4 py-3.5">
      <code className="rounded-md bg-(--site-stage) px-1.5 py-0.5 font-mono text-xs leading-loose text-foreground">
        {type}
      </code>
    </td>
    <td className="px-4 py-3.5 font-mono text-xs text-muted-foreground">{defaultValue}</td>
    <td className="rounded-r-xl px-4 py-3.5 text-muted-foreground">{text}</td>
  </tr>
);

const ApiHead = () => (
  <thead>
    <tr className="bg-(--site-stage)">
      {HEADERS.map((header) => (
        <th
          key={header}
          scope="col"
          className="px-4 py-2.5 font-mono text-xs font-medium text-muted-foreground first:rounded-l-xl last:rounded-r-xl"
        >
          {header}
        </th>
      ))}
    </tr>
  </thead>
);

const ApiRows = ({ caption, rows }: { caption: string; rows: ApiProp[] }) => (
  <ScrollArea.Root>
    <ScrollArea.Viewport
      tabIndex={0}
      aria-label={caption}
      className="overflow-x-auto rounded-xl outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
    >
      <table className="w-full min-w-[560px] border-collapse text-left text-sm">
        <caption className="mb-2 px-1 text-left text-sm font-semibold text-foreground">
          {caption}
        </caption>
        <ApiHead />
        <tbody>
          {rows.map((row) => (
            <ApiRow key={row.name} {...row} />
          ))}
        </tbody>
      </table>
    </ScrollArea.Viewport>
  </ScrollArea.Root>
);

export const ApiTable = ({
  props,
  title = "API",
  description,
  splitEvents = false,
}: {
  props: ApiProp[];
  title?: string;
  description?: string;
  /** 是否把事件回调单列为 Events 表 */
  splitEvents?: boolean;
}) => {
  const isEvent = (row: ApiProp) =>
    splitEvents && row.name.split("/").every((name) => EVENT_NAME.test(name.trim()));
  const events = props.filter(isEvent);
  const attributes = props.filter((row) => !isEvent(row));

  return (
    <section
      data-testid="api-table"
      aria-labelledby="api-title"
      className="flex flex-col gap-5 rounded-2xl bg-(--site-surface) p-5 shadow-xs"
    >
      <div>
        <h2 id="api-title" className="text-lg font-semibold tracking-tight">
          {title}
        </h2>
        {description && <p className="mt-2 mb-0 text-sm text-muted-foreground">{description}</p>}
      </div>
      <ApiRows caption={splitEvents ? "Props" : title} rows={attributes} />
      {events.length > 0 && <ApiRows caption="Events" rows={events} />}
    </section>
  );
};
