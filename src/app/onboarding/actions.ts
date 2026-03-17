"use server";

import { revalidatePath } from "next/cache";

import type { Database } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";
import {
  onboardingSchema,
  type OnboardingFormValues,
} from "@/lib/validations/onboarding";

export interface SaveProfileActionResult {
  message: string;
  success: boolean;
}

export async function saveProfileAction(
  values: OnboardingFormValues,
): Promise<SaveProfileActionResult> {
  const parsed = onboardingSchema.safeParse(values);

  if (!parsed.success) {
    return {
      message: parsed.error.issues[0]?.message ?? "Dados invalidos.",
      success: false,
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      message: "Sua sessao expirou. Faca login novamente.",
      success: false,
    };
  }

  const payload: Database["public"]["Tables"]["profiles"]["Insert"] = {
    ...(parsed.data as OnboardingFormValues),
    id: user.id,
  };

  const { error } = await supabase.from("profiles").upsert(payload);

  if (error) {
    return {
      message: "Nao foi possivel salvar seu perfil agora.",
      success: false,
    };
  }

  revalidatePath("/dashboard");
  revalidatePath("/onboarding");

  return {
    message: "Perfil salvo com sucesso.",
    success: true,
  };
}
