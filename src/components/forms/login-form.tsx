"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction } from "@/actions/auth";
import { SubmitButton } from "@/components/submit-button";
import { errorTextClass, inputClass, labelClass, primaryButton } from "@/lib/ui";
import type { FormState } from "@/lib/validation";

export function LoginForm({ next }: { next?: string }) {
  const [state, formAction] = useActionState<FormState, FormData>(loginAction, {});

  return (
    <form action={formAction} className="space-y-4">
      {next ? <input type="hidden" name="next" value={next} /> : null}

      {state.errors?.form ? (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {state.errors.form}
        </p>
      ) : null}

      <div>
        <label htmlFor="email" className={labelClass}>
          Email doanh nghiệp
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={state.values?.email ?? ""}
          className={inputClass}
          placeholder="ban@congty.vn"
        />
        {state.errors?.email ? <p className={errorTextClass}>{state.errors.email}</p> : null}
      </div>

      <div>
        <label htmlFor="password" className={labelClass}>
          Mật khẩu
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={inputClass}
          placeholder="••••••••"
        />
        {state.errors?.password ? <p className={errorTextClass}>{state.errors.password}</p> : null}
      </div>

      <SubmitButton className={`${primaryButton} w-full`} pendingLabel="Đang đăng nhập…">
        Đăng nhập
      </SubmitButton>

      <p className="text-center text-sm text-charcoal/60">
        Chưa có tài khoản?{" "}
        <Link href="/register" className="font-semibold text-forest-800 hover:underline">
          Tạo tài khoản doanh nghiệp
        </Link>
      </p>
    </form>
  );
}
