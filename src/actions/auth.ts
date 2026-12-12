"use server";

import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";
import { createSession, destroySession, hashPassword, safeNextPath, verifyPassword } from "@/lib/auth";
import { db } from "@/lib/db";
import { fieldErrors, loginSchema, registerSchema, type FormState } from "@/lib/validation";

function stringValues(formData: FormData, keys: string[]): Record<string, string> {
  return Object.fromEntries(keys.map((key) => [key, String(formData.get(key) ?? "")]));
}

export async function registerAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = Object.fromEntries(formData.entries());
  const parsed = registerSchema.safeParse(raw);
  const keys = ["fullName", "email", "phone", "role"];

  if (!parsed.success) {
    return { errors: fieldErrors(parsed.error), values: stringValues(formData, keys) };
  }

  const { fullName, email, phone, role, password } = parsed.data;

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    return {
      errors: { email: "Email này đã có tài khoản. Hãy đăng nhập hoặc dùng email khác." },
      values: stringValues(formData, keys),
    };
  }

  let userId: string;
  try {
    const user = await db.user.create({
      data: {
        fullName,
        email,
        phone: phone ?? null,
        role,
        passwordHash: await hashPassword(password),
      },
    });
    userId = user.id;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return {
        errors: { email: "Email này đã có tài khoản. Hãy đăng nhập hoặc dùng email khác." },
        values: stringValues(formData, keys),
      };
    }
    throw error;
  }

  await createSession(userId);
  redirect("/dashboard/profile?onboarding=1");
}

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return {
      errors: fieldErrors(parsed.error),
      values: { email: String(formData.get("email") ?? "") },
    };
  }

  const user = await db.user.findUnique({ where: { email: parsed.data.email } });
  const invalid = { errors: { form: "Email hoặc mật khẩu không đúng." } };

  if (!user || !user.isActive) return invalid;
  const passwordOk = await verifyPassword(parsed.data.password, user.passwordHash);
  if (!passwordOk) return invalid;

  await createSession(user.id);
  redirect(safeNextPath(formData.get("next")));
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/");
}
