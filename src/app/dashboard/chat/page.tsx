import { MessageCircle, Sparkles } from "lucide-react";
import { redirect } from "next/navigation";

import { FitAIChat } from "@/components/chat/fitai-chat";
import { parseStoredPlanContent } from "@/lib/plans/schema";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardChatPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [{ data: profile }, { data: activePlan }] = await Promise.all([
    supabase.from("profiles").select("nome, objetivo, nivel").eq("id", user.id).maybeSingle(),
    supabase
      .from("plans")
      .select("titulo, treinos")
      .eq("user_id", user.id)
      .eq("is_active", true)
      .maybeSingle(),
  ]);

  if (!profile) {
    redirect("/onboarding");
  }

  if (!activePlan) {
    redirect("/dashboard/new-plan");
  }

  const parsedPlan = parseStoredPlanContent(activePlan.treinos);

  if (!parsedPlan) {
    redirect("/dashboard");
  }

  return (
    <main className="flex min-h-screen flex-col bg-[radial-gradient(circle_at_top,_rgba(139,92,246,0.24),_transparent_40%),linear-gradient(180deg,rgba(15,23,42,0.98),rgba(2,6,23,1))]">
      <section className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 pb-0 pt-4 sm:px-6 sm:pt-6">
        <header className="rounded-[2rem] border border-white/10 bg-white/5 p-5 shadow-2xl shadow-violet-950/20 backdrop-blur sm:p-6">
          <div className="flex items-start gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/25 via-fuchsia-500/15 to-indigo-500/20 text-violet-100">
              <Sparkles className="size-5" />
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-center gap-2 text-sm uppercase tracking-[0.18em] text-violet-200/80">
                <MessageCircle className="size-4" />
                FitAI Chat
              </div>
              <h1 className="text-2xl font-semibold text-white sm:text-3xl">Seu personal trainer virtual</h1>
              <p className="text-sm leading-6 text-slate-300 sm:text-base">
                {profile.nome}, seu plano atual e <span className="text-white">{activePlan.titulo}</span>. Pergunte sobre execucao, variacoes, descanso e duvidas basicas de alimentacao.
              </p>
            </div>
          </div>
        </header>

        <div className="mt-4 min-h-0 flex-1 pb-0">
          <FitAIChat />
        </div>
      </section>
    </main>
  );
}
