"use server";

import { createClient } from "@/lib/supabase/server";
import _ from "lodash";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function signup(formData: FormData) {
  const supabase = await createClient();

  const data = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
    confirmPassword: formData.get("confirm-password") as string,
  };

  if (
    !_.isString(data.email) ||
    !_.isString(data.password) ||
    !_.isString(data.confirmPassword) ||
    data.email.length === 0 ||
    data.password.length === 0 ||
    data.confirmPassword.length === 0
  ) {
    return redirect("/error?message=missing-fields");
  }

  if (data.password !== data.confirmPassword) {
    return redirect("/error?message=passwords-do-not-match");
  }

  const { headers } = await import("next/headers");
  const headerList = await headers();
  const origin = headerList.get("origin");

  const emailRedirectTo = `${origin}/signup/confirm`;

  const { error } = await supabase.auth.signUp({
    email: data.email,
    password: data.password,

    options: { emailRedirectTo },
  });

  if (error) {
    return redirect("/error?message=signup-failed");
  }

  revalidatePath("/", "layout");
  redirect("/signup/wait-for-confirm");
}
