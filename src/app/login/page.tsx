import { redirect } from "next/navigation";

import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { createClient } from "@/lib/supabase/server";

interface LoginPageProps {
  searchParams?: Promise<{
    error?: string;
  }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }

  const params = await searchParams;
  const showConfirmError = params?.error === "confirm";

  return (
    <AuthShell
      description="Entre com email e senha para acessar seu painel de treinos no FitAI."
      footer="Seu acesso usa Supabase Auth com cookies SSR no App Router."
      title="Acesse sua conta"
    >
      {showConfirmError ? (
        <div className="mb-5 rounded-2xl border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
          O link de confirmacao expirou ou nao pode ser validado. Tente se cadastrar novamente.
        </div>
      ) : null}
      <LoginForm />
    </AuthShell>
  );
}
