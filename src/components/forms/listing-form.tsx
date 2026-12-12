"use client";

import { useActionState, useState } from "react";
import { createListingAction, updateListingAction } from "@/actions/listings";
import { Plus, Trash } from "@/components/icons";
import { SubmitButton } from "@/components/submit-button";
import {
  AVAILABILITIES,
  AVAILABILITY_LABELS,
  PROVINCES,
  SUPPLY_FREQUENCIES,
  SUPPLY_FREQUENCY_LABELS,
  UNITS,
  UNIT_LABELS,
} from "@/lib/constants";
import {
  errorTextClass,
  hintClass,
  inputClass,
  labelClass,
  primaryButton,
  secondaryButton,
  selectClass,
  textareaClass,
} from "@/lib/ui";
import type { FormState } from "@/lib/validation";

export type ListingFormCategory = {
  id: string;
  name: string;
  types: { id: string; name: string }[];
};

export type ListingFormDefaults = {
  id?: string;
  title: string;
  categoryId: string;
  typeId: string;
  description: string;
  quantity: string;
  unit: string;
  price: string;
  priceNegotiable: boolean;
  minOrderQuantity: string;
  moisture: string;
  packaging: string;
  supplyFrequency: string;
  applications: string;
  availability: string;
  province: string;
  district: string;
  deliveryNote: string;
  attributes: { label: string; value: string }[];
  imageCount: number;
};

type FieldValues = Omit<ListingFormDefaults, "id" | "attributes" | "imageCount">;

function Field({
  id,
  label,
  optional = false,
  error,
  hint,
  children,
}: {
  id?: string;
  label: string;
  optional?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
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

export function ListingForm({
  mode,
  categories,
  defaults,
}: {
  mode: "create" | "edit";
  categories: ListingFormCategory[];
  defaults: ListingFormDefaults;
}) {
  const action = mode === "edit" ? updateListingAction : createListingAction;
  const [state, formAction] = useActionState<FormState, FormData>(action, {});
  const [fields, setFields] = useState<FieldValues>({
    title: defaults.title,
    categoryId: defaults.categoryId,
    typeId: defaults.typeId,
    description: defaults.description,
    quantity: defaults.quantity,
    unit: defaults.unit,
    price: defaults.price,
    priceNegotiable: defaults.priceNegotiable,
    minOrderQuantity: defaults.minOrderQuantity,
    moisture: defaults.moisture,
    packaging: defaults.packaging,
    supplyFrequency: defaults.supplyFrequency,
    applications: defaults.applications,
    availability: defaults.availability,
    province: defaults.province,
    district: defaults.district,
    deliveryNote: defaults.deliveryNote,
  });
  const [attributes, setAttributes] = useState(defaults.attributes);

  const update = (key: keyof FieldValues) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => setFields((current) => ({ ...current, [key]: event.target.value }));

  const activeCategory = categories.find((category) => category.id === fields.categoryId);

  return (
    <form action={formAction} className="space-y-6">
      {mode === "edit" && defaults.id ? <input type="hidden" name="listingId" value={defaults.id} /> : null}

      {state.errors?.form ? (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {state.errors.form}
        </p>
      ) : null}

      <section className="rounded-xl border border-sand-200 bg-white p-5 sm:p-6">
        <h2 className="text-base font-semibold text-forest-950">Thông tin vật liệu</h2>
        <div className="mt-4 space-y-5">
          <Field id="title" label="Tiêu đề tin đăng" error={state.errors?.title}>
            <input
              id="title"
              name="title"
              value={fields.title}
              onChange={update("title")}
              className={inputClass}
              placeholder="Ví dụ: Trấu khô nguyên chất từ nhà máy xay xát"
              maxLength={140}
            />
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="categoryId" label="Nhóm vật liệu" error={state.errors?.categoryId}>
              <select
                id="categoryId"
                name="categoryId"
                value={fields.categoryId}
                onChange={(event) => {
                  setFields((current) => ({ ...current, categoryId: event.target.value, typeId: "" }));
                }}
                className={selectClass}
              >
                <option value="">Chọn nhóm vật liệu</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="typeId" label="Loại vật liệu" optional error={state.errors?.typeId}>
              <select
                id="typeId"
                name="typeId"
                value={fields.typeId}
                onChange={update("typeId")}
                className={selectClass}
                disabled={!activeCategory || activeCategory.types.length === 0}
              >
                <option value="">Chọn loại vật liệu</option>
                {activeCategory?.types.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Field
            id="description"
            label="Mô tả vật liệu"
            error={state.errors?.description}
            hint="Mô tả nguồn gốc, hình dạng, tạp chất và cách xử lý. Người mua cần thông tin cụ thể để đánh giá phù hợp."
          >
            <textarea
              id="description"
              name="description"
              rows={5}
              value={fields.description}
              onChange={update("description")}
              className={textareaClass}
              placeholder="Ví dụ: Trấu thu từ dây chuyền xay xát lúa, độ ẩm 10–12%, tạp chất dưới 3%, có thể cung ứng liên tục theo tuần…"
            />
          </Field>
        </div>
      </section>

      <section className="rounded-xl border border-sand-200 bg-white p-5 sm:p-6">
        <h2 className="text-base font-semibold text-forest-950">Khối lượng và giá</h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <Field id="quantity" label="Khối lượng sẵn có" error={state.errors?.quantity}>
            <input
              id="quantity"
              name="quantity"
              type="number"
              min="0"
              step="any"
              value={fields.quantity}
              onChange={update("quantity")}
              className={inputClass}
            />
          </Field>
          <Field id="unit" label="Đơn vị" error={state.errors?.unit}>
            <select id="unit" name="unit" value={fields.unit} onChange={update("unit")} className={selectClass}>
              {UNITS.map((unit) => (
                <option key={unit} value={unit}>
                  {UNIT_LABELS[unit]}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field
            id="price"
            label={`Giá (đồng/${UNIT_LABELS[(fields.unit as (typeof UNITS)[number]) ?? "kg"] ?? fields.unit})`}
            optional
            error={state.errors?.price}
            hint="Để trống nếu chưa có giá cố định."
          >
            <input
              id="price"
              name="price"
              type="number"
              min="0"
              step="1"
              value={fields.price}
              onChange={update("price")}
              className={inputClass}
              placeholder="Ví dụ: 1250"
            />
          </Field>
          <div className="flex items-end pb-2">
            <label className="flex items-center gap-2 text-sm text-charcoal/80">
              <input
                type="checkbox"
                name="priceNegotiable"
                checked={fields.priceNegotiable}
                onChange={(event) =>
                  setFields((current) => ({ ...current, priceNegotiable: event.target.checked }))
                }
                className="h-4 w-4 rounded border-sand-200 accent-forest-800"
              />
              Có thể thương lượng giá
            </label>
          </div>
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field id="minOrderQuantity" label="Khối lượng đặt tối thiểu" optional error={state.errors?.minOrderQuantity}>
            <input
              id="minOrderQuantity"
              name="minOrderQuantity"
              type="number"
              min="0"
              step="any"
              value={fields.minOrderQuantity}
              onChange={update("minOrderQuantity")}
              className={inputClass}
            />
          </Field>
          <Field id="moisture" label="Độ ẩm (%)" optional error={state.errors?.moisture}>
            <input
              id="moisture"
              name="moisture"
              type="number"
              min="0"
              max="100"
              step="0.1"
              value={fields.moisture}
              onChange={update("moisture")}
              className={inputClass}
            />
          </Field>
          <Field id="packaging" label="Quy cách đóng gói" optional error={state.errors?.packaging}>
            <input
              id="packaging"
              name="packaging"
              value={fields.packaging}
              onChange={update("packaging")}
              className={inputClass}
              placeholder="Bao PP 50kg, bán rời, ép kiện…"
            />
          </Field>
          <Field id="supplyFrequency" label="Tần suất cung ứng" optional error={state.errors?.supplyFrequency}>
            <select
              id="supplyFrequency"
              name="supplyFrequency"
              value={fields.supplyFrequency}
              onChange={update("supplyFrequency")}
              className={selectClass}
            >
              <option value="">Không xác định</option>
              {SUPPLY_FREQUENCIES.map((frequency) => (
                <option key={frequency} value={frequency}>
                  {SUPPLY_FREQUENCY_LABELS[frequency]}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div className="mt-5">
          <Field
            id="applications"
            label="Ứng dụng / lĩnh vực phù hợp"
            optional
            error={state.errors?.applications}
            hint="Ví dụ: nhiên liệu lò hơi, sản xuất than sinh học, ủ phân hữu cơ, làm giá thể trồng trọt…"
          >
            <textarea
              id="applications"
              name="applications"
              rows={3}
              value={fields.applications}
              onChange={update("applications")}
              className={textareaClass}
            />
          </Field>
        </div>
      </section>

      <section className="rounded-xl border border-sand-200 bg-white p-5 sm:p-6">
        <h2 className="text-base font-semibold text-forest-950">Vị trí và giao nhận</h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <Field id="province" label="Tỉnh / thành phố" error={state.errors?.province}>
            <select
              id="province"
              name="province"
              value={fields.province}
              onChange={update("province")}
              className={selectClass}
            >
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
          <Field id="availability" label="Trạng thái hàng" error={state.errors?.availability}>
            <select
              id="availability"
              name="availability"
              value={fields.availability}
              onChange={update("availability")}
              className={selectClass}
            >
              {AVAILABILITIES.map((availability) => (
                <option key={availability} value={availability}>
                  {AVAILABILITY_LABELS[availability]}
                </option>
              ))}
            </select>
          </Field>
          <Field id="deliveryNote" label="Điều kiện giao nhận" optional error={state.errors?.deliveryNote}>
            <input
              id="deliveryNote"
              name="deliveryNote"
              value={fields.deliveryNote}
              onChange={update("deliveryNote")}
              className={inputClass}
              placeholder="Bên mua tự vận chuyển, hỗ trợ giao trong 50km…"
            />
          </Field>
        </div>
      </section>

      <section className="rounded-xl border border-sand-200 bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-forest-950">Thông số bổ sung</h2>
            <p className={hintClass}>Thêm các chỉ tiêu riêng của vật liệu, tối đa 10 dòng.</p>
          </div>
          <button
            type="button"
            onClick={() => setAttributes((current) => (current.length >= 10 ? current : [...current, { label: "", value: "" }]))}
            className={`${secondaryButton} shrink-0 px-3 py-2 text-xs`}
          >
            <Plus /> Thêm thông số
          </button>
        </div>

        {attributes.length === 0 ? (
          <p className="mt-4 text-sm text-charcoal/50">Chưa có thông số bổ sung.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {attributes.map((attribute, index) => (
              <div key={index} className="flex flex-col gap-2 sm:flex-row">
                <input
                  name="attributeLabel"
                  value={attribute.label}
                  onChange={(event) =>
                    setAttributes((current) =>
                      current.map((item, itemIndex) =>
                        itemIndex === index ? { ...item, label: event.target.value } : item,
                      ),
                    )
                  }
                  className={inputClass}
                  placeholder="Tên thông số (ví dụ: Độ tro)"
                  maxLength={80}
                />
                <input
                  name="attributeValue"
                  value={attribute.value}
                  onChange={(event) =>
                    setAttributes((current) =>
                      current.map((item, itemIndex) =>
                        itemIndex === index ? { ...item, value: event.target.value } : item,
                      ),
                    )
                  }
                  className={inputClass}
                  placeholder="Giá trị (ví dụ: 12–15%)"
                  maxLength={200}
                />
                <button
                  type="button"
                  onClick={() => setAttributes((current) => current.filter((_, itemIndex) => itemIndex !== index))}
                  className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg border border-sand-200 px-3 text-charcoal/60 transition hover:border-red-200 hover:text-red-700"
                  aria-label="Xóa thông số"
                >
                  <Trash />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-xl border border-sand-200 bg-white p-5 sm:p-6">
        <h2 className="text-base font-semibold text-forest-950">Hình ảnh vật liệu</h2>
        <p className={hintClass}>
          Ảnh thực tế giúp người mua đánh giá chính xác. Tối đa 6 ảnh, mỗi ảnh không quá 5MB (JPG, PNG, WebP).
          {defaults.imageCount > 0 ? ` Tin đăng hiện có ${defaults.imageCount} ảnh.` : ""}
        </p>
        <input
          type="file"
          name="images"
          multiple
          accept="image/jpeg,image/png,image/webp"
          className="mt-3 block w-full cursor-pointer rounded-lg border border-dashed border-sand-200 bg-sand-50 px-4 py-6 text-sm text-charcoal/60 file:mr-3 file:rounded-md file:border-0 file:bg-forest-800 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white"
        />
        {state.errors?.images ? <p className={errorTextClass}>{state.errors.images}</p> : null}
      </section>

      {state.errors && Object.keys(state.errors).length > 0 ? (
        <p className="rounded-lg border border-amber-300/60 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Vui lòng kiểm tra lại các trường được đánh dấu. Bản nháp chỉ yêu cầu tiêu đề và nhóm vật liệu.
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton className={primaryButton} pendingLabel="Đang lưu…" name="intent" value="publish">
          {mode === "edit" ? "Lưu và hiển thị" : "Đăng tin"}
        </SubmitButton>
        <SubmitButton className={secondaryButton} pendingLabel="Đang lưu nháp…" name="intent" value="draft">
          Lưu nháp
        </SubmitButton>
      </div>
    </form>
  );
}
