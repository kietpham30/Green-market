"use client";

import { useActionState, useState } from "react";
import { createQuoteAction } from "@/actions/quotes";
import { SubmitButton } from "@/components/submit-button";
import { UNITS, UNIT_LABELS } from "@/lib/constants";
import { errorTextClass, hintClass, inputClass, labelClass, primaryButton, selectClass, textareaClass } from "@/lib/ui";
import type { FormState } from "@/lib/validation";

export function QuoteForm({
  listingId,
  unit,
  suggestedQuantity,
}: {
  listingId: string;
  unit: string;
  suggestedQuantity: string;
}) {
  const [state, formAction] = useActionState<FormState, FormData>(createQuoteAction, {});
  const [fields, setFields] = useState({
    quantity: suggestedQuantity,
    unit,
    targetPrice: "",
    message: "",
  });

  const update = (key: keyof typeof fields) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => setFields((current) => ({ ...current, [key]: event.target.value }));

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="listingId" value={listingId} />

      {state.errors?.form ? (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
          {state.errors.form}
        </p>
      ) : null}

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="quote-quantity" className={labelClass}>
            Số lượng cần mua
          </label>
          <input
            id="quote-quantity"
            name="quantity"
            type="number"
            min="0"
            step="any"
            value={fields.quantity}
            onChange={update("quantity")}
            className={inputClass}
          />
          {state.errors?.quantity ? <p className={errorTextClass}>{state.errors.quantity}</p> : null}
        </div>
        <div>
          <label htmlFor="quote-unit" className={labelClass}>
            Đơn vị
          </label>
          <select
            id="quote-unit"
            name="unit"
            value={fields.unit}
            onChange={update("unit")}
            className={selectClass}
          >
            {UNITS.map((option) => (
              <option key={option} value={option}>
                {UNIT_LABELS[option]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="quote-price" className={labelClass}>
          Giá mong muốn <span className="font-normal text-charcoal/45">(đồng/đơn vị, không bắt buộc)</span>
        </label>
        <input
          id="quote-price"
          name="targetPrice"
          type="number"
          min="0"
          step="1"
          value={fields.targetPrice}
          onChange={update("targetPrice")}
          className={inputClass}
          placeholder="Ví dụ: 1100"
        />
        {state.errors?.targetPrice ? <p className={errorTextClass}>{state.errors.targetPrice}</p> : null}
      </div>

      <div>
        <label htmlFor="quote-message" className={labelClass}>
          Nội dung yêu cầu
        </label>
        <textarea
          id="quote-message"
          name="message"
          rows={4}
          value={fields.message}
          onChange={update("message")}
          className={textareaClass}
          placeholder="Nhu cầu sử dụng, thời gian giao hàng, yêu cầu về chất lượng, địa điểm nhận hàng…"
        />
        {state.errors?.message ? <p className={errorTextClass}>{state.errors.message}</p> : null}
      </div>

      <SubmitButton className={`${primaryButton} w-full`} pendingLabel="Đang gửi…">
        Gửi yêu cầu báo giá
      </SubmitButton>
      <p className={hintClass}>
        Yêu cầu sẽ được gửi tới nhà cung cấp. Thông tin liên hệ của doanh nghiệp bạn được chia sẻ để hai
        bên trao đổi giao dịch.
      </p>
    </form>
  );
}
