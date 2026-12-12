"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registerAction } from "@/actions/auth";
import { SubmitButton } from "@/components/submit-button";
import { errorTextClass, hintClass, inputClass, labelClass, primaryButton } from "@/lib/ui";
import type { FormState } from "@/lib/validation";

const ROLE_OPTIONS = [
  {
    value: "SUPPLIER",
    title: "Nhà cung cấp",
    description: "Tôi có phụ phẩm nông nghiệp cần bán.",
  },
  {
    value: "BUYER",
    title: "Người mua",
    description: "Tôi cần tìm nguồn nguyên liệu phụ phẩm.",
  },
  {
    value: "BOTH",
    title: "Cả hai",
    description: "Doanh nghiệp tôi vừa cung cấp vừa thu mua.",
  },
];

export function RegisterForm() {
  const [state, formAction] = useActionState<FormState, FormData>(registerAction, {});

  return (
    <form action={formAction} className="space-y-4">
      {state.errors?.form ? (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {state.errors.form}
        </p>
      ) : null}

      <div>
        <label htmlFor="fullName" className={labelClass}>
          Họ và tên người đại diện
        </label>
        <input
          id="fullName"
          name="fullName"
          required
          autoComplete="name"
          defaultValue={state.values?.fullName ?? ""}
          className={inputClass}
          placeholder="Nguyễn Văn A"
        />
        {state.errors?.fullName ? <p className={errorTextClass}>{state.errors.fullName}</p> : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="email" className={labelClass}>
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            defaultValue={state.values?.email ?? ""}
            className={inputClass}
            placeholder="ban@congty.vn"
          />
          {state.errors?.email ? <p className={errorTextClass}>{state.errors.email}</p> : null}
        </div>
        <div>
          <label htmlFor="phone" className={labelClass}>
            Số điện thoại <span className="font-normal text-charcoal/45">(không bắt buộc)</span>
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            defaultValue={state.values?.phone ?? ""}
            className={inputClass}
            placeholder="0901 234 567"
          />
          {state.errors?.phone ? <p className={errorTextClass}>{state.errors.phone}</p> : null}
        </div>
      </div>

      <fieldset>
        <legend className={labelClass}>Vai trò của bạn trên RE:SOURCE</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {ROLE_OPTIONS.map((option) => (
            <label
              key={option.value}
              className="cursor-pointer rounded-lg border border-sand-200 bg-white p-3 transition hover:border-forest-600/40 has-[:checked]:border-forest-700 has-[:checked]:bg-leaf-100/60"
            >
              <input
                type="radio"
                name="role"
                value={option.value}
                defaultChecked={option.value === (state.values?.role ?? "SUPPLIER")}
                className="sr-only"
              />
              <span className="block text-sm font-semibold text-forest-950">{option.title}</span>
              <span className="mt-1 block text-xs leading-relaxed text-charcoal/60">{option.description}</span>
            </label>
          ))}
        </div>
        {state.errors?.role ? <p className={errorTextClass}>{state.errors.role}</p> : null}
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="password" className={labelClass}>
            Mật khẩu
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            className={inputClass}
            placeholder="Ít nhất 8 ký tự"
          />
          {state.errors?.password ? <p className={errorTextClass}>{state.errors.password}</p> : null}
        </div>
        <div>
          <label htmlFor="confirmPassword" className={labelClass}>
            Nhập lại mật khẩu
          </label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            required
            autoComplete="new-password"
            className={inputClass}
            placeholder="Nhập lại mật khẩu"
          />
          {state.errors?.confirmPassword ? (
            <p className={errorTextClass}>{state.errors.confirmPassword}</p>
          ) : null}
        </div>
      </div>

      <div>
        <label className="flex items-start gap-2.5 text-sm text-charcoal/70">
          <input type="checkbox" name="acceptTerms" className="mt-0.5 h-4 w-4 rounded border-sand-200 accent-forest-800" />
          <span>
            Tôi đồng ý với điều khoản sử dụng và chính sách xử lý dữ liệu của RE:SOURCE, và cam kết
            cung cấp thông tin doanh nghiệp chính xác.
          </span>
        </label>
        {state.errors?.acceptTerms ? <p className={errorTextClass}>{state.errors.acceptTerms}</p> : null}
      </div>

      <SubmitButton className={`${primaryButton} w-full`} pendingLabel="Đang tạo tài khoản…">
        Tạo tài khoản
      </SubmitButton>

      <p className={hintClass}>
        Bước tiếp theo: hoàn thiện hồ sơ doanh nghiệp để có thể đăng tin hoặc gửi yêu cầu báo giá.
      </p>

      <p className="text-center text-sm text-charcoal/60">
        Đã có tài khoản?{" "}
        <Link href="/login" className="font-semibold text-forest-800 hover:underline">
          Đăng nhập
        </Link>
      </p>
    </form>
  );
}
