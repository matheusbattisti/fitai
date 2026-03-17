"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import {
  loginSchema,
  registerSchema,
  type LoginFormValues,
  type RegisterFormValues,
} from "@/lib/validations/auth";

export interface AuthActionResult {
  message: string;
  redirectTo?: string;
  success: boolean;
}

function getFriendlyAuthMessage(message: string): string {
  const normalized = message.toLowerCase();

  if (normalized.includes("invalid login credentials")) {
    return "Email ou senha invalidos.";
  }

  if (normalized.includes("email not confirmed")) {
    return "Confirme seu email para continuar.";
  }

  if (normalized.includes("already registered")) {
    return "Ja existe uma conta com este email.";
  }

  return "Nao foi possivel concluir a autenticacao agora.";
}

async function getBaseUrl(): Promise<string> {
  const headerStore = await headers();
  const origin = headerStore.get("origin");

  if (origin) {
    return origin;
  }

  const host = headerStore.get("x-forwarded-host") ?? headerStore.get("host");
  const protocol = headerStore.get("x-forwarded-proto") ?? "http";

  if (host) {
    return `${protocol}://${host}`;
  }

  return "http://localhost:3000";
}

export async function signInAction(
  values: LoginFormValues,
): Promise<AuthActionResult> {
  const parsed = loginSchema.safeParse(values);

  if (!parsed.success) {
    return {
      message: parsed.error.issues[0]?.message ?? "Dados invalidos.",
      success: false,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    return {
      message: getFriendlyAuthMessage(error.message),
      success: false,
    };
  }

  revalidatePath("/", "layout");

  return {
    message: "Login realizado com sucesso.",
    redirectTo: "/dashboard",
    success: true,
  };
}

export async function signUpAction(
  values: RegisterFormValues,
): Promise<AuthActionResult> {
  const parsed = registerSchema.safeParse(values);

  if (!parsed.success) {
    return {
      message: parsed.error.issues[0]?.message ?? "Dados invalidos.",
      success: false,
    };
  }

  const supabase = await createClient();
  const emailRedirectTo = `${await getBaseUrl()}/auth/confirm?next=/onboarding`;

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo,
    },
  });

  if (error) {
    return {
      message: getFriendlyAuthMessage(error.message),
      success: false,
    };
  }

  revalidatePath("/", "layout");

  if (!data.session) {
    return {
      message: "Conta criada. Se a confirmacao por email estiver ativa, confirme seu email para seguir ao onboarding.",
      success: true,
    };
  }

  return {
    message: "Conta criada com sucesso.",
    redirectTo: "/onboarding",
    success: true,
  };
}

export async function signOutAction(): Promise<never> {
  const supabase = await createClient();

  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}
