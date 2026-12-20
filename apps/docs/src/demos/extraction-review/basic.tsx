"use client";

/**
 * 示例：ExtractionReview 的三份文档、来源连线与失败案例记忆。
 */
import { ExtractionReview, type FailureCase, type ReviewDoc } from "@matt-ui/motion";
import { useState } from "react";
import { INITIAL_FAILURE_CASES, REVIEW_DOCS, REVIEW_MODEL } from "./data";

export default function ExtractionReviewBasic() {
  const [docs, setDocs] = useState<ReviewDoc[]>(REVIEW_DOCS);
  const [cases, setCases] = useState<FailureCase[]>(INITIAL_FAILURE_CASES);

  return (
    <div className="mx-auto w-full max-w-[900px] min-w-0">
      <ExtractionReview
        data={{ docs, model: REVIEW_MODEL, cases }}
        defaultFieldId="product"
        onCheckField={(field, doc) =>
          setDocs((prev) =>
            prev.map((d) =>
              d.id !== doc.id
                ? d
                : {
                    ...d,
                    fields: d.fields.map((f) =>
                      f.id === field.id ? { ...f, reviewState: { status: "checked" } } : f,
                    ),
                  },
            ),
          )
        }
        onSaveCase={(failureCase, doc) => {
          setCases((prev) =>
            prev.some((item) => item.id === failureCase.id) ? prev : [failureCase, ...prev],
          );
          setDocs((prev) =>
            prev.map((d) =>
              d.id !== doc.id
                ? d
                : {
                    ...d,
                    fields: d.fields.map((f) =>
                      f.label === failureCase.field
                        ? { ...f, reviewState: { status: "wrong", right: failureCase.right } }
                        : f,
                    ),
                  },
            ),
          );
        }}
      />
    </div>
  );
}
