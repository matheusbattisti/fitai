import type { ComponentType } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, CalendarDays, Gauge, Target, UserRound } from "lucide-react";

import { GeneratePlanCard } from "@/components/plans/generate-plan-card";
import type { Database } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";

type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];

function getGoalLabel(goal: ProfileRow["objetivo"]) {
  switch (goal) {
    case "emagrecer":
      return "Emagrecer";
    case "ganhar massa":
      return "Ganhar massa";
    case "condicionamento":
      return "Condicionamento";
  }
}

function getLevelLabel(level: ProfileRow["nivel"]) {
  switch (level) {
    case "iniciante":
      return "Iniciante";
    case "intermediario":
      return "Intermediario";
    case "avancado":
      return "Avancado";
  }
}

export default async function NewPlanPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const profileResult = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  const profile = profileResult.data as ProfileRow | null;

  if (!profile) {
    redirect("/onboarding");
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-10 sm:px-6 lg:px-8">
      <section className="flex flex-col gap-4 rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl shadow-violet-950/20 backdrop-blur sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-3">
            <p className="text-sm uppercase tracking-[0.22em] text-violet-200/80">
              Novo plano com IA
            </p>
            <div className="space-y-2">
              <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Gere seu proximo ciclo de treino
              </h1>
              <p className="max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
                A geracao usa seu perfil atual para montar uma rotina de 30 dias com divisao semanal, aquecimento e orientacoes praticas em cada sessao.
              </p>
            </div>
          </div>

          <Link
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/10 px-5 text-sm font-medium text-white transition hover:bg-white/15"
            href="/dashboard"
          >
            <ArrowLeft className="size-4" />
            Voltar ao dashboard
          </Link>
        </div>
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <article className="rounded-[2rem] border border-white/10 bg-slate-950/50 p-6 backdrop-blur sm:p-8">
          <div className="mb-6 space-y-2">
            <p className="text-sm uppercase tracking-[0.18em] text-slate-400">
              Resumo do perfil
            </p>
            <h2 className="text-2xl font-semibold text-white">{profile.nome}</h2>
            <p className="text-sm text-slate-300">{user.email}</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <ProfileItem icon={Target} label="Objetivo" value={getGoalLabel(profile.objetivo)} />
            <ProfileItem icon={Gauge} label="Nivel" value={getLevelLabel(profile.nivel)} />
            <ProfileItem icon={CalendarDays} label="Frequencia" value={`${profile.dias_treino_semana} dias/semana`} />
            <ProfileItem icon={UserRound} label="Biometria" value={`${profile.idade} anos · ${profile.peso_kg} kg · ${profile.altura_cm} cm`} />
          </div>
        </article>

        <GeneratePlanCard profile={profile} />
      </section>
    </main>
  );
}

interface ProfileItemProps {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
}

function ProfileItem({ icon: Icon, label, value }: ProfileItemProps) {
  return (
    <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-4">
      <div className="mb-3 flex size-10 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-200">
        <Icon className="size-4" />
      </div>
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-1 text-sm font-medium leading-6 text-white">{value}</p>
    </div>
  );
}
