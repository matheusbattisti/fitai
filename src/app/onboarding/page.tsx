import { redirect } from "next/navigation";

import { OnboardingForm } from "@/components/onboarding/onboarding-form";
import { createClient } from "@/lib/supabase/server";

export default async function OnboardingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (profile) {
    redirect("/dashboard");
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12 sm:px-6 lg:px-8">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,rgba(139,92,246,0.2),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(99,102,241,0.18),transparent_30%)]" />

      <section className="w-full max-w-4xl rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl shadow-violet-950/30 backdrop-blur-xl sm:p-8">
        <div className="mb-8 space-y-4 text-center sm:mb-10">
          <p className="text-sm uppercase tracking-[0.22em] text-violet-200/80">
            Onboarding FitAI
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            Monte seu perfil em menos de 1 minuto
          </h1>
          <p className="mx-auto max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
            Vamos usar essas informacoes para personalizar seus planos e deixar o dashboard pronto para sua rotina.
          </p>
          <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
            {user.email}
          </p>
        </div>

        <OnboardingForm />
      </section>
    </main>
  );
}
