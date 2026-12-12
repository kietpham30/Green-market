"use client";

import { useActionState, useState } from "react";
import { updateCompanyAction } from "@/actions/company";
import { SubmitButton } from "@/components/submit-button";
import { PROVINCES } from "@/lib/constants";
import { errorTextClass, hintClass, inputClass, labelClass, primaryButton, selectClass, textareaClass } from "@/lib/ui";
import type { FormState } from "@/lib/validation";

type CompanyDefaults = {
  name: string;
  description: string;
  taxCode: string;
  businessLicenseRef: string;
  province: string;
  district: string;
  address: string;
  website: string;
  phone: string;
};

function Field({
  id,
  label,
  optional = false,
  error,
  children,
  hint,
}: {
  id?: string;
  label: string;
  optional?: boolean;
  error?: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label} {optional ? <span className="font-normal text-charcoal/45">(không bắt buộc)</span> : null}
      </label>
      {children}
      {hint ? <p className={hintClass}>{hint}</p> : null}
      {error ? <p className={errorTextClass}>{error}</p> : null}
    </div>
  );
}

export function CompanyForm({ defaults }: { defaults: CompanyDefaults }) {
  const [state, formAction] = useActionState<FormState, FormData>(updateCompanyAction, {});
  const [fields, setFields] = useState(defaults);

  const update = (key: keyof CompanyDefaults) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => setFields((current) => ({ ...current, [key]: event.target.value }));

  return (
    <form action={formAction} className="space-y-5">
      {state.errors?.form ? (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {state.errors.form}
        </p>
      ) : null}

      <Field id="name" label="Tên doanh nghiệp / cơ sở" error={state.errors?.name}>
        <input id="name" name="name" required value={fields.name} onChange={update("name")} className={inputClass} />
      </Field>

      <Field id="description" label="Giới thiệu doanh nghiệp" optional error={state.errors?.description}>
        <textarea
          id="description"
          name="description"
          rows={4}
          value={fields.description}
          onChange={update("description")}
          className={textareaClass}
          placeholder="Lĩnh vực hoạt động, nguồn nguyên liệu, năng lực cung ứng…"
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="province" label="Tỉnh / thành phố" error={state.errors?.province}>
          <select id="province" name="province" required value={fields.province} onChange={update("province")} className={selectClass}>
            <option value="">Chọn tỉnh/thành phố</option>
            {PROVINCES.map((province) => (
              <option key={province} value={province}>
                {province}
              </option>
            ))}
          </select>
        </Field>
        <Field id="district" label="Quận / huyện" optional error={state.errors?.district}>
          <input id="district" name="district" value={fields.district} onChange={update("district")} className={inputClass} />
        </Field>
      </div>

      <Field id="address" label="Địa chỉ" error={state.errors?.address}>
        <input
          id="address"
          name="address"
          value={fields.address}
          onChange={update("address")}
          className={inputClass}
          placeholder="Số nhà, đường, xã/phường…"
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="taxCode" label="Mã số thuế" optional error={state.errors?.taxCode} hint="Cần có để gửi xác minh doanh nghiệp.">
          <input id="taxCode" name="taxCode" value={fields.taxCode} onChange={update("taxCode")} className={inputClass} />
        </Field>
        <Field
          id="businessLicenseRef"
          label="Số giấy phép đăng ký kinh doanh"
          optional
          error={state.errors?.businessLicenseRef}
          hint="Cần có để gửi xác minh doanh nghiệp."
        >
          <input
            id="businessLicenseRef"
            name="businessLicenseRef"
            value={fields.businessLicenseRef}
            onChange={update("businessLicenseRef")}
            className={inputClass}
          />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="phone" label="Số điện thoại liên hệ" optional error={state.errors?.phone}>
          <input id="phone" name="phone" type="tel" value={fields.phone} onChange={update("phone")} className={inputClass} />
        </Field>
        <Field id="website" label="Website" optional error={state.errors?.website}>
          <input
            id="website"
            name="website"
            value={fields.website}
            onChange={update("website")}
            className={inputClass}
            placeholder="https://"
          />
        </Field>
      </div>

      <SubmitButton className={primaryButton} pendingLabel="Đang lưu…">
        Lưu hồ sơ doanh nghiệp
      </SubmitButton>
    </form>
  );
}
