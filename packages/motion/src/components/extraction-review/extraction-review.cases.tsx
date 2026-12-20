/**
 * ExtractionReview 的失败案例卡片：可滚动列表、教训悬停标题与新增案例标记。
 */
import { ArrowRight } from "lucide-react";
import { ExrLogo } from "./extraction-review.parts.js";
import type { ExtractionReviewLabels, FailureCase } from "./extraction-review.types.js";
import {
  exrCaseField,
  exrCaseMain,
  exrCaseMeta,
  exrCaseRight,
  exrCaseRow,
  exrCaseWrong,
  exrCases,
  exrCasesCount,
  exrCasesHead,
  exrCasesList,
  exrCasesSub,
  exrCasesTitle,
  exrDot,
} from "./extraction-review.variants.js";

export const ExrCasesCard = ({
  cases,
  modelName,
  labels,
  formatValue,
  freshIds,
}: {
  cases: readonly FailureCase[];
  modelName: string;
  labels: ExtractionReviewLabels;
  formatValue: (value: number) => string;
  freshIds?: ReadonlySet<string>;
}) => (
  <div data-slot="extraction-review-cases" className={exrCases} data-exr-cases="">
    <div className={exrCasesHead}>
      <div className="min-w-0">
        <p className={exrCasesTitle}>{labels.casesTitle}</p>
        <span className={exrCasesSub}>{labels.casesSubtitle(modelName)}</span>
      </div>
      <span className={exrCasesCount}>{formatValue(cases.length)}</span>
    </div>
    <ul
      className={exrCasesList}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 滚动区域需要支持键盘滚动。
      tabIndex={0}
      aria-label={labels.casesList}
    >
      {cases.length === 0 ? (
        <li className="px-2 py-2 text-[11px] leading-4 text-muted-foreground">
          {labels.casesEmpty}
        </li>
      ) : (
        cases.map((item) => (
          <FailureRow
            key={item.id}
            item={item}
            labels={labels}
            formatValue={formatValue}
            freshIds={freshIds}
          />
        ))
      )}
    </ul>
  </div>
);

function FailureRow({
  item,
  labels,
  formatValue,
  freshIds,
}: {
  item: FailureCase;
  labels: ExtractionReviewLabels;
  formatValue: (value: number) => string;
  freshIds?: ReadonlySet<string>;
}) {
  return (
    <li
      className={`${exrCaseRow} exr-case-row`}
      title={item.lesson}
      data-exr-fresh={freshIds?.has(item.id) ? "" : undefined}
      data-exr-case=""
    >
      <ExrLogo logo={item.logo} className={exrDot} />
      <span className={exrCaseMain}>
        <code className={exrCaseField} dir="ltr" title={item.field}>
          {item.field}
        </code>
        <s className={`${exrCaseWrong} exr-case-wrong`} title={item.wrong}>
          {item.wrong}
        </s>
        {item.right ? (
          <>
            <ArrowRight aria-hidden="true" className="size-3 shrink-0 text-muted-foreground" />
            <b className={exrCaseRight} title={item.right}>
              {item.right}
            </b>
          </>
        ) : null}
      </span>
      <span className={exrCaseMeta}>
        {item.avoided !== undefined ? (
          <>
            <span className="exr-avoided-word">{labels.avoidedPrefix}</span>
            {labels.avoidedCount(formatValue(item.avoided))}
          </>
        ) : (
          <span className="exr-new font-medium">{labels.newBadge}</span>
        )}
      </span>
    </li>
  );
}
