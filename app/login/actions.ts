"use server";

import { createClient } from "@/lib/supabase/server";
import _ from "lodash";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function login(formData: FormData) {
  const supabase = await createClient();

  const data = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };

  if (
    !_.isString(data.email) ||
    !_.isString(data.password) ||
    data.email.length === 0 ||
    data.password.length === 0
  ) {
    redirect("/login?message=invalid-inputs");
  }

  const { error } = await supabase.auth.signInWithPassword(data);

  if (error) {
    redirect("/error?message=login-failed");
  }

  revalidatePath("/", "layout");
  redirect("/upload");
}
