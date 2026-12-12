import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";

export default async function DashboardIndexPage() {
  const user = await requireUser("/dashboard");
  if (user.role === "ADMIN") redirect("/dashboard/admin");
  if (user.role === "BUYER") redirect("/dashboard/buyer");
  redirect("/dashboard/supplier");
}
