"use client";

import { useActionState, useState } from "react";
import { addTypeAction, createCategoryAction } from "@/actions/admin";
import { SubmitButton } from "@/components/submit-button";
import { errorTextClass, hintClass, inputClass, labelClass, primaryButton, secondaryButton, textareaClass } from "@/lib/ui";
import type { FormState } from "@/lib/validation";

export function CategoryCreateForm() {
  const [state, formAction] = useActionState<FormState, FormData>(createCategoryAction, {});
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [types, setTypes] = useState("");

  return (
    <form action={formAction} className="space-y-4">
      {state.errors?.form ? (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {state.errors.form}
        </p>
      ) : null}

      <div>
        <label htmlFor="category-name" className={labelClass}>
          Tên danh mục
        </label>
        <input
          id="category-name"
          name="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className={inputClass}
          placeholder="Ví dụ: Bã mía"
        />
        {state.errors?.name ? <p className={errorTextClass}>{state.errors.name}</p> : null}
      </div>

      <div>
        <label htmlFor="category-description" className={labelClass}>
          Mô tả <span className="font-normal text-charcoal/45">(không bắt buộc)</span>
        </label>
        <textarea
          id="category-description"
          name="description"
          rows={2}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          className={textareaClass}
        />
        {state.errors?.description ? <p className={errorTextClass}>{state.errors.description}</p> : null}
      </div>

      <div>
        <label htmlFor="category-types" className={labelClass}>
          Các loại vật liệu ban đầu
        </label>
        <textarea
          id="category-types"
          name="types"
          rows={3}
          value={types}
          onChange={(event) => setTypes(event.target.value)}
          className={textareaClass}
          placeholder={"Mỗi dòng một loại, ví dụ:\nBã mía\nMật rỉ"}
        />
        <p className={hintClass}>Có thể bỏ trống và thêm từng loại sau.</p>
        {state.errors?.types ? <p className={errorTextClass}>{state.errors.types}</p> : null}
      </div>

      <SubmitButton className={primaryButton} pendingLabel="Đang tạo…">
        Tạo danh mục
      </SubmitButton>
    </form>
  );
}

export function AddTypeForm({ categoryId }: { categoryId: string }) {
  const [state, formAction] = useActionState<FormState, FormData>(addTypeAction, {});
  const [name, setName] = useState("");

  return (
    <form action={formAction} className="mt-3 flex flex-wrap items-start gap-2">
      <input type="hidden" name="categoryId" value={categoryId} />
      <div className="min-w-40 flex-1">
        <input
          name="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className={`${inputClass} py-2`}
          placeholder="Thêm loại vật liệu"
        />
        {state.errors?.name ? <p className={errorTextClass}>{state.errors.name}</p> : null}
        {state.errors?.form ? <p className={errorTextClass}>{state.errors.form}</p> : null}
      </div>
      <SubmitButton className={`${secondaryButton} px-3 py-2`} pendingLabel="Đang thêm…">
        Thêm loại
      </SubmitButton>
    </form>
  );
}
