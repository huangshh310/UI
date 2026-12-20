/**
 * Bubble 端点：请求与响应节点及其详情卡片。
 */
import { MessageSquare, Waypoints } from "lucide-react";
import type { FallbackChainView } from "./fallback-chain.data.js";
import type { ChainEnd, FallbackDetail } from "./fallback-chain.types.js";
import { fbkNodeFromClass, fbkNodeToClass, fbkPopClass } from "./fallback-chain.variants.js";

interface FbkEndpointProps {
  side: "from" | "to";
  route?: string;
  sub?: string;
  end?: ChainEnd;
  tooltipId: string;
  status: "pending" | "answered" | "failed";
  answeredModel?: string;
  note?: string;
  tried: number;
  total: number;
  time: string;
  cost: string;
  view: FallbackChainView;
}

const fbkEndpointRow = (row: FallbackDetail, key: string) => (
  <span className="fbk-pop-row" key={key}>
    <span className="fbk-pop-label">{row.label}</span>
    <span className="fbk-pop-value">{row.value}</span>
  </span>
);

function endpointDetails(props: FbkEndpointProps) {
  const { side, answeredModel, route, tried, total, cost, time, end, status, note, view } = props;
  const { labels } = view;
  const count = labels.triedOfTotal(tried, total);
  const details = end?.details ?? [];
  if (side === "from") {
    return { subtitle: route, rows: [...details, { label: labels.fieldTriedSoFar, value: count }] };
  }
  const rows: FallbackDetail[] = [
    { label: labels.fieldTotalTime, value: time },
    { label: labels.fieldTotalCost, value: cost },
    { label: labels.fieldAttempts, value: count },
  ];
  if (status !== "answered") {
    const subtitle = status === "failed" ? labels.responseFailedDesc : labels.responseWaitingDesc;
    return { subtitle, rows };
  }
  if (note) rows.push({ label: labels.fieldOutput, value: note });
  return { subtitle: labels.responseFromModel(answeredModel ?? ""), rows: rows.concat(details) };
}

function FbkEndpointPop(props: FbkEndpointProps) {
  const { end, side, status, tooltipId, view } = props;
  if (!end) return null;
  const { subtitle, rows } = endpointDetails(props);
  const quote = side === "from" || status === "answered" ? end.text : null;
  const { labels } = view;
  const statusBadge = {
    pending: labels.responsePending,
    answered: labels.responseDelivered,
    failed: labels.responseFailed,
  }[status];

  return (
    <span className={fbkPopClass} id={tooltipId} role="tooltip">
      <span className="fbk-pop-head">
        <span className="fbk-pop-logo">{end.logo}</span>
        <span className="fbk-pop-who">
          <span className="fbk-pop-title">{end.name}</span>
          <span className="fbk-pop-sub">{subtitle}</span>
        </span>
        {side === "to" && (
          <span className="fbk-pop-badge" data-tone={status}>
            {statusBadge}
          </span>
        )}
      </span>
      {quote && (
        <span className="fbk-pop-quote">
          <span>{quote}</span>
        </span>
      )}
      <span className="fbk-pop-rows">{rows.map((row, i) => fbkEndpointRow(row, String(i)))}</span>
    </span>
  );
}

function NodeText({ side, route, end, sub, view }: FbkEndpointProps) {
  const { labels } = view;
  const detail = side === "from" ? (route ?? end?.name) : (sub ?? labels.responseWaitingSub);
  return (
    <span className="fbk-node-text">
      <span className="fbk-node-title">{side === "from" ? labels.request : labels.response}</span>
      {detail && (
        <span className="fbk-node-sub" title={detail}>
          {detail}
        </span>
      )}
    </span>
  );
}

export function FallbackChainEndpoint(props: FbkEndpointProps) {
  const { side, end, tooltipId, status } = props;
  const Icon = side === "from" ? Waypoints : MessageSquare;
  return (
    <div
      data-slot="fallback-chain-endpoint"
      data-side={side}
      className={side === "from" ? fbkNodeFromClass : fbkNodeToClass}
      data-state={side === "to" ? status : undefined}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 提供端点信息时需要键盘访问提示卡。
      tabIndex={end ? 0 : undefined}
      aria-describedby={end ? tooltipId : undefined}
    >
      <span className="fbk-node-icon">{end?.logo ?? <Icon size={16} aria-hidden />}</span>
      <NodeText {...props} />
      <FbkEndpointPop {...props} />
    </div>
  );
}
