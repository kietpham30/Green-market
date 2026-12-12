"use client";

import { useActionState, useState } from "react";
import { respondQuoteAction } from "@/actions/quotes";
import { SubmitButton } from "@/components/submit-button";
import { errorTextClass, inputClass, labelClass, primaryButton, selectClass } from "@/lib/ui";
import type { FormState } from "@/lib/validation";

export function QuoteResponseForm({
  quoteId,
  initialResponse,
}: {
  quoteId: string;
  initialResponse: string;
}) {
  const [state, formAction] = useActionState<FormState, FormData>(respondQuoteAction, {});
  const [response, setResponse] = useState(initialResponse);
  const [decision, setDecision] = useState("RESPONDED");

  return (
    <form action={formAction} className="mt-3 space-y-3 rounded-lg border border-sand-100 bg-sand-50 p-3.5">
      <input type="hidden" name="quoteId" value={quoteId} />

      {state.errors?.form ? (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {state.errors.form}
        </p>
      ) : null}

      <div>
        <label htmlFor={`response-${quoteId}`} className={labelClass}>
          Phản hồi cho người mua
        </label>
        <textarea
          id={`response-${quoteId}`}
          name="response"
          rows={3}
          value={response}
          onChange={(event) => setResponse(event.target.value)}
          className={`${inputClass} bg-white`}
          placeholder="Xác nhận khả năng cung ứng, giá, thời gian giao hàng…"
        />
        {state.errors?.response ? <p className={errorTextClass}>{state.errors.response}</p> : null}
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor={`decision-${quoteId}`} className={labelClass}>
            Quyết định
          </label>
          <select
            id={`decision-${quoteId}`}
            name="decision"
            value={decision}
            onChange={(event) => setDecision(event.target.value)}
            className={`${selectClass} bg-white`}
          >
            <option value="RESPONDED">Đã phản hồi</option>
            <option value="ACCEPTED">Chấp nhận báo giá</option>
            <option value="DECLINED">Từ chối</option>
          </select>
        </div>
        <SubmitButton className={primaryButton} pendingLabel="Đang gửi…">
          Gửi phản hồi
        </SubmitButton>
      </div>
    </form>
  );
}
