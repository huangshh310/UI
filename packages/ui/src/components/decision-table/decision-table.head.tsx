/**
 * DecisionTable 的头部与请求条。
 */
import { cn } from "@matt-ui/utils";
import { Globe } from "lucide-react";
import { HIT_POLICY_LABELS } from "./decision-table.cells.js";
import { formatRequestValue } from "./decision-table.dmn.js";
import type {
  DecisionAgent,
  DecisionHitPolicy,
  DecisionInput,
  DecisionRequest,
} from "./decision-table.types.js";
import {
  dmnAvatar,
  dmnAvatarImage,
  dmnAvatarSmall,
  dmnHead,
  dmnMark,
  dmnMeta,
  dmnName,
  dmnPixelOff,
  dmnPixelOn,
  dmnPolicy,
  dmnPolicyCode,
  dmnRequest,
  dmnRequestName,
  dmnSource,
  dmnSourceLogo,
  dmnSourceText,
  dmnValue,
  dmnValueLabel,
  dmnValueText,
  dmnValues,
  dmnVersion,
  dmnWho,
  dmnWhoText,
} from "./decision-table.variants.js";

const PIXEL_PATTERN = [true, true, true, false, true, false, true, true, true];

/** 头部 3×3 像素标记；检查期间由根节点 data-state=checking 触发闪烁。 */
export const AgentMark = ({ agent }: { agent?: DecisionAgent }) => (
  <span
    role={agent ? "img" : undefined}
    aria-label={agent ? `Agent: ${agent.name}` : undefined}
    aria-hidden={agent ? undefined : true}
    title={agent?.name}
    className={dmnMark}
  >
    {PIXEL_PATTERN.map((on, index) => (
      <i
        key={index}
        data-pixel=""
        data-on={on ? "" : undefined}
        className={on ? dmnPixelOn : dmnPixelOff}
        style={{
          animationDelay: `calc(var(--ui-duration-fast) * ${Math.floor(index / 3) + (index % 3)})`,
        }}
      />
    ))}
  </span>
);

export const DecisionHeader = ({
  name,
  version,
  ruleCount,
  hitPolicy,
  agent,
}: {
  name: string;
  version?: string;
  ruleCount: number;
  hitPolicy: DecisionHitPolicy;
  agent?: DecisionAgent;
}) => (
  <header className={dmnHead}>
    <AgentMark agent={agent} />
    <span className={dmnName} dir="auto">
      {name || "Decision table"}
    </span>
    {version && <span className={dmnVersion}>{version}</span>}
    <span className={dmnMeta}>
      {ruleCount} {ruleCount === 1 ? "rule" : "rules"}
    </span>
    <span className={dmnPolicy} title={`Hit policy: ${HIT_POLICY_LABELS[hitPolicy]}`}>
      <b className={dmnPolicyCode}>{hitPolicy}</b>
      <span>{HIT_POLICY_LABELS[hitPolicy]}</span>
    </span>
  </header>
);

function initialsOf(name: string): string {
  const words = String(name ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "?";
  return words
    .slice(0, 2)
    .map((word) => Array.from(word)[0] ?? "")
    .join("")
    .toUpperCase();
}

function isSafePhoto(source?: string): source is string {
  if (!source || /[\s"'<>]/.test(source)) return false;
  if (source.startsWith("/") && !source.startsWith("//")) return true;
  if (source.startsWith("./") || source.startsWith("../")) return true;
  return /^https?:\/\//i.test(source);
}

export const Face = ({
  request,
  small = false,
}: {
  request: Pick<DecisionRequest, "name" | "photo">;
  small?: boolean;
}) => (
  <span
    data-initials={initialsOf(request.name)}
    className={cn(dmnAvatar, small && dmnAvatarSmall, "before:content-[attr(data-initials)]")}
    aria-hidden="true"
  >
    {isSafePhoto(request.photo) && (
      <img
        src={request.photo}
        alt=""
        className={dmnAvatarImage}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={(event) => {
          event.currentTarget.style.display = "none";
        }}
      />
    )}
  </span>
);

export const RequestBar = ({
  request,
  inputs,
  liveInput,
}: {
  request: DecisionRequest;
  inputs: readonly DecisionInput[];
  liveInput: number | null;
}) => {
  const values = request.values ?? {};
  return (
    <div className={dmnRequest} data-slot="decision-request">
      <RequestIdentity request={request} />
      <div className={dmnValues}>
        {inputs.map((input, index) => {
          const value = Object.hasOwn(values, input.id) ? values[input.id] : undefined;
          return (
            <span
              key={input.id}
              className={dmnValue}
              data-slot="decision-value"
              data-live={liveInput === index ? "" : undefined}
            >
              <span className={dmnValueLabel}>{input.label}</span>
              <b className={dmnValueText}>{formatRequestValue(input, value)}</b>
            </span>
          );
        })}
      </div>
    </div>
  );
};

function RequestIdentity({ request }: { request: DecisionRequest }) {
  return (
    <div className={dmnWho}>
      <Face key={request.photo ?? request.id} request={request} />
      <span className={dmnWhoText}>
        <b className={dmnRequestName} dir="auto">
          {request.name || "Unknown request"}
        </b>
        {(request.source || request.detail) && (
          <span className={dmnSource}>
            {request.source && (
              <>
                <span className={dmnSourceLogo} aria-hidden>
                  {request.sourceLogo ?? <Globe size={14} />}
                </span>
                <span className={dmnSourceText}>{request.source}</span>
              </>
            )}
            {request.detail && <span className={dmnSourceText}>{request.detail}</span>}
          </span>
        )}
      </span>
    </div>
  );
}
