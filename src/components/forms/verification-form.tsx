"use client";

import { useActionState } from "react";
import { submitVerificationAction } from "@/actions/company";
import { SubmitButton } from "@/components/submit-button";
import { errorTextClass, labelClass, primaryButton, textareaClass } from "@/lib/ui";
import type { FormState } from "@/lib/validation";

export function VerificationForm() {
  const [state, formAction] = useActionState<FormState, FormData>(submitVerificationAction, {});

  return (
    <form action={formAction} className="space-y-3">
      {state.errors?.form ? (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {state.errors.form}
        </p>
      ) : null}

      <div>
        <label htmlFor="verification-note" className={labelClass}>
          Ghi chú gửi quản trị viên <span className="font-normal text-charcoal/45">(không bắt buộc)</span>
        </label>
        <textarea
          id="verification-note"
          name="note"
          rows={3}
          className={textareaClass}
          placeholder="Thông tin bổ sung, người liên hệ, giấy tờ kèm theo…"
        />
        {state.errors?.note ? <p className={errorTextClass}>{state.errors.note}</p> : null}
      </div>

      <SubmitButton className={primaryButton} pendingLabel="Đang gửi…">
        Gửi hồ sơ xác minh
      </SubmitButton>
    </form>
  );
}
