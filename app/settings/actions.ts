import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function updateProfile(formData: FormData): Promise<void> {
  "use server";
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return;
  }

  const name = formData.get("name") as string;
  const phone = formData.get("phone") as string;
  const whatsappEnabled = formData.get("whatsapp_enabled") === "on";
  const language = formData.get("language") as string;

  const data = {
    id: user.id,
    name,
    phone,
    whatsapp_enabled: whatsappEnabled,
    language_preference: language,
    updated_at: new Date().toISOString(),
  };

  // filter out all null or undefined values
  const upsertData = Object.fromEntries(
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    Object.entries(data).filter(([_, v]) => v != null)
  );

  const { error } = await supabase.from("profiles").upsert(upsertData);

  if (error) {
    throw new Error("Failed to update profile");
  }

  revalidatePath("/settings");
}
