"use client";

import { useActionState, useState } from "react";
import { createReportAction } from "@/actions/reports";
import { SubmitButton } from "@/components/submit-button";
import { REPORT_REASONS } from "@/lib/constants";
import { dangerButton, errorTextClass, hintClass, labelClass, selectClass, textareaClass } from "@/lib/ui";
import type { FormState } from "@/lib/validation";

export function ReportForm({ listingId }: { listingId: string }) {
  const [state, formAction] = useActionState<FormState, FormData>(createReportAction, {});
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");

  return (
    <details className="mt-6 rounded-xl border border-sand-200 bg-white">
      <summary className="cursor-pointer list-none px-4 py-3 text-sm font-medium text-charcoal/60 hover:text-forest-800">
        Báo cáo tin đăng này
      </summary>
      <form action={formAction} className="space-y-3 border-t border-sand-100 p-4">
        <input type="hidden" name="listingId" value={listingId} />

        {state.errors?.form ? (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
            {state.errors.form}
          </p>
        ) : null}

        <div>
          <label htmlFor="report-reason" className={labelClass}>
            Lý do
          </label>
          <select
            id="report-reason"
            name="reason"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            className={selectClass}
          >
            <option value="">Chọn lý do</option>
            {REPORT_REASONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {state.errors?.reason ? <p className={errorTextClass}>{state.errors.reason}</p> : null}
        </div>

        <div>
          <label htmlFor="report-details" className={labelClass}>
            Chi tiết <span className="font-normal text-charcoal/45">(không bắt buộc)</span>
          </label>
          <textarea
            id="report-details"
            name="details"
            rows={3}
            value={details}
            onChange={(event) => setDetails(event.target.value)}
            className={textareaClass}
            placeholder="Mô tả vấn đề bạn phát hiện…"
          />
          {state.errors?.details ? <p className={errorTextClass}>{state.errors.details}</p> : null}
        </div>

        <SubmitButton className={dangerButton} pendingLabel="Đang gửi…">
          Gửi báo cáo
        </SubmitButton>
        <p className={hintClass}>Báo cáo được gửi tới quản trị viên và không hiển thị công khai.</p>
      </form>
    </details>
  );
}
