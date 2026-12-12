import { z } from "zod";
import {
  AVAILABILITIES,
  PROVINCES,
  REGISTRABLE_ROLES,
  REPORT_REASONS,
  SUPPLY_FREQUENCIES,
  UNITS,
} from "./constants";

const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

const optionalTrimmed = (max: number, label: string) =>
  z.preprocess(
    emptyToUndefined,
    z.string().trim().max(max, `${label} tối đa ${max} ký tự.`).optional(),
  );

const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Email không hợp lệ."));

const phoneField = z.preprocess(
  emptyToUndefined,
  z
    .string()
    .trim()
    .regex(/^[0-9+\s.\-()]{8,20}$/, "Số điện thoại không hợp lệ.")
    .optional(),
);

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const output: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.length ? issue.path.join(".") : "form";
    if (!output[key]) output[key] = issue.message;
  }
  return output;
}

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Vui lòng nhập họ tên.").max(80, "Họ tên tối đa 80 ký tự."),
    email: emailField,
    phone: phoneField,
    role: z.enum(REGISTRABLE_ROLES, { error: "Vui lòng chọn vai trò." }),
    password: z
      .string()
      .min(8, "Mật khẩu cần ít nhất 8 ký tự.")
      .max(72, "Mật khẩu tối đa 72 ký tự."),
    confirmPassword: z.string(),
    acceptTerms: z.literal("on", { error: "Bạn cần đồng ý với điều khoản sử dụng." }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Mật khẩu nhập lại không khớp.",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Vui lòng nhập mật khẩu."),
});

export const companySchema = z.object({
  name: z.string().trim().min(2, "Vui lòng nhập tên doanh nghiệp.").max(120, "Tên doanh nghiệp tối đa 120 ký tự."),
  description: optionalTrimmed(2000, "Mô tả"),
  taxCode: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .trim()
      .regex(/^[0-9A-Za-z\-]{5,20}$/, "Mã số thuế không hợp lệ.")
      .optional(),
  ),
  businessLicenseRef: optionalTrimmed(120, "Số giấy phép"),
  province: z.enum(PROVINCES, { error: "Vui lòng chọn tỉnh/thành phố." }),
  district: optionalTrimmed(80, "Quận/huyện"),
  address: optionalTrimmed(200, "Địa chỉ"),
  website: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .trim()
      .max(200)
      .regex(/^https?:\/\/\S+$/i, "Website phải bắt đầu bằng http:// hoặc https://")
      .optional(),
  ),
  phone: phoneField,
});

export const listingSchema = z.object({
  title: z.string().trim().min(5, "Tiêu đề cần ít nhất 5 ký tự.").max(140, "Tiêu đề tối đa 140 ký tự."),
  categoryId: z.string().trim().min(1, "Vui lòng chọn nhóm vật liệu."),
  typeId: optionalTrimmed(50, "Loại vật liệu"),
  description: z
    .string()
    .trim()
    .min(30, "Mô tả cần ít nhất 30 ký tự để người mua đánh giá vật liệu.")
    .max(5000, "Mô tả tối đa 5.000 ký tự."),
  quantity: z.coerce
    .number()
    .positive("Số lượng phải lớn hơn 0.")
    .max(10_000_000, "Số lượng quá lớn."),
  unit: z.enum(UNITS, { error: "Đơn vị không hợp lệ." }),
  price: z.preprocess(
    emptyToUndefined,
    z.coerce
      .number()
      .int("Giá phải là số nguyên (đồng).")
      .min(0, "Giá không được âm.")
      .max(1_000_000_000_000, "Giá quá lớn.")
      .optional(),
  ),
  priceNegotiable: z.preprocess((value) => value === "on" || value === "true", z.boolean()),
  minOrderQuantity: z.preprocess(
    emptyToUndefined,
    z.coerce.number().positive("Số lượng tối thiểu phải lớn hơn 0.").max(10_000_000).optional(),
  ),
  moisture: z.preprocess(
    emptyToUndefined,
    z.coerce
      .number()
      .min(0, "Độ ẩm từ 0 đến 100%.")
      .max(100, "Độ ẩm từ 0 đến 100%.")
      .optional(),
  ),
  packaging: optionalTrimmed(200, "Quy cách đóng gói"),
  supplyFrequency: z.preprocess(
    emptyToUndefined,
    z.enum(SUPPLY_FREQUENCIES, { error: "Tần suất cung ứng không hợp lệ." }).optional(),
  ),
  applications: optionalTrimmed(2000, "Ứng dụng"),
  availability: z.enum(AVAILABILITIES, { error: "Trạng thái hàng không hợp lệ." }),
  province: z.enum(PROVINCES, { error: "Vui lòng chọn tỉnh/thành phố." }),
  district: optionalTrimmed(80, "Quận/huyện"),
  deliveryNote: optionalTrimmed(500, "Ghi chú giao hàng"),
});

// Bản nháp chỉ cần tiêu đề và danh mục; các trường còn lại có thể bổ sung sau.
export const draftListingSchema = z.object({
  title: z.string().trim().min(1, "Vui lòng nhập tiêu đề tạm.").max(140, "Tiêu đề tối đa 140 ký tự."),
  categoryId: z.string().trim().min(1, "Vui lòng chọn nhóm vật liệu."),
  typeId: optionalTrimmed(50, "Loại vật liệu"),
  description: z.string().trim().max(5000, "Mô tả tối đa 5.000 ký tự.").optional().default(""),
  quantity: z
    .preprocess(emptyToUndefined, z.coerce.number().min(0, "Số lượng không hợp lệ.").max(10_000_000).default(1)),
  unit: z.enum(UNITS).default("kg"),
  price: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int("Giá phải là số nguyên (đồng).").min(0).max(1_000_000_000_000).optional(),
  ),
  priceNegotiable: z.preprocess((value) => value === "on" || value === "true", z.boolean()),
  minOrderQuantity: z.preprocess(
    emptyToUndefined,
    z.coerce.number().positive("Số lượng tối thiểu phải lớn hơn 0.").max(10_000_000).optional(),
  ),
  moisture: z.preprocess(
    emptyToUndefined,
    z.coerce.number().min(0, "Độ ẩm từ 0 đến 100%.").max(100, "Độ ẩm từ 0 đến 100%.").optional(),
  ),
  packaging: optionalTrimmed(200, "Quy cách đóng gói"),
  supplyFrequency: z.preprocess(
    emptyToUndefined,
    z.enum(SUPPLY_FREQUENCIES, { error: "Tần suất cung ứng không hợp lệ." }).optional(),
  ),
  applications: optionalTrimmed(2000, "Ứng dụng"),
  availability: z.enum(AVAILABILITIES).default("AVAILABLE"),
  province: z.string().trim().max(80).optional().default(""),
  district: optionalTrimmed(80, "Quận/huyện"),
  deliveryNote: optionalTrimmed(500, "Ghi chú giao hàng"),
});

export const quoteSchema = z.object({
  quantity: z.coerce.number().positive("Số lượng phải lớn hơn 0.").max(10_000_000, "Số lượng quá lớn."),
  unit: z.enum(UNITS, { error: "Đơn vị không hợp lệ." }),
  targetPrice: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int("Giá mong muốn phải là số nguyên.").min(0).max(1_000_000_000_000).optional(),
  ),
  message: z
    .string()
    .trim()
    .min(10, "Vui lòng mô tả nhu cầu (ít nhất 10 ký tự).")
    .max(1500, "Nội dung tối đa 1.500 ký tự."),
});

export const quoteResponseSchema = z.object({
  response: z
    .string()
    .trim()
    .min(2, "Vui lòng nhập nội dung phản hồi.")
    .max(2000, "Phản hồi tối đa 2.000 ký tự."),
  decision: z.enum(["RESPONDED", "ACCEPTED", "DECLINED"], { error: "Lựa chọn không hợp lệ." }),
});

export const reportSchema = z.object({
  reason: z.enum(REPORT_REASONS, { error: "Vui lòng chọn lý do báo cáo." }),
  details: optionalTrimmed(1000, "Chi tiết"),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Tên danh mục cần ít nhất 2 ký tự.").max(80, "Tên danh mục tối đa 80 ký tự."),
  description: optionalTrimmed(300, "Mô tả"),
  types: optionalTrimmed(1000, "Danh sách loại vật liệu"),
});

export const materialTypeSchema = z.object({
  categoryId: z.string().min(1, "Danh mục không hợp lệ."),
  name: z.string().trim().min(2, "Tên loại vật liệu cần ít nhất 2 ký tự.").max(80, "Tên tối đa 80 ký tự."),
});

export const verificationReviewSchema = z.object({
  decision: z.enum(["APPROVE", "REJECT"], { error: "Quyết định không hợp lệ." }),
  note: optionalTrimmed(1000, "Ghi chú"),
});

export type FormState = {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string>;
  values?: Record<string, string>;
};
