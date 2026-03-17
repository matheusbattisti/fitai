import { redirect } from "next/navigation";

import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";
import { createClient } from "@/lib/supabase/server";

export default async function RegisterPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <AuthShell
      description="Crie sua conta para desbloquear onboarding, planos personalizados e check-ins."
      footer="Senha minima de 6 caracteres."
      title="Criar conta"
    >
      <RegisterForm />
    </AuthShell>
  );
}
