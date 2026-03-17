import Link from "next/link";
import { redirect } from "next/navigation";
import { Check, MessageCircle, Sparkles } from "lucide-react";

import { signOutAction } from "@/app/login/actions";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { parseStoredPlanContent } from "@/lib/plans/schema";
import type { Database } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";

type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
type PlanRow = Database["public"]["Tables"]["plans"]["Row"];
type CheckinRow = Database["public"]["Tables"]["checkins"]["Row"];

function getTodayIsoDate() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function getCurrentDayNumber(startDate: string | null, duration: number) {
  if (!startDate) {
    return 1;
  }

  const start = new Date(`${startDate}T00:00:00`);
  const today = new Date(`${getTodayIsoDate()}T00:00:00`);
  const diffInDays = Math.floor((today.getTime() - start.getTime()) / 86400000);

  return Math.min(Math.max(diffInDays + 1, 1), duration);
}

function getMotivationMessage(progress: number) {
  if (progress > 50) {
    return "Voce ta voando!";
  }

  if (progress < 25) {
    return "Bora manter o ritmo!";
  }

  return "Consistencia bate intensidade. Vamos seguir firmes!";
}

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

function buildDayStatus(dayNumber: number, duration: number, completedDays: Set<number>, currentDay: number) {
  if (completedDays.has(dayNumber)) {
    return "done" as const;
  }

  if (dayNumber === currentDay && currentDay <= duration) {
    return "today" as const;
  }

  if (dayNumber < currentDay) {
    return "missed" as const;
  }

  return "future" as const;
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [profileResult, activePlanResult] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase
      .from("plans")
      .select("id, titulo, descricao, duracao_dias, data_inicio, treinos")
      .eq("user_id", user.id)
      .eq("is_active", true)
      .maybeSingle(),
  ]);

  const profile = profileResult.data as ProfileRow | null;
  const activePlan = activePlanResult.data as Pick<
    PlanRow,
    "id" | "titulo" | "descricao" | "duracao_dias" | "data_inicio" | "treinos"
  > | null;

  if (!profile) {
    redirect("/onboarding");
  }

  const todayIso = getTodayIsoDate();

  if (!activePlan) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-10 sm:px-6 lg:px-8">
        <section className="flex flex-col gap-4 rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl shadow-violet-950/20 backdrop-blur sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-3">
              <p className="text-sm uppercase tracking-[0.22em] text-violet-200/80">Dashboard</p>
              <div className="space-y-2">
                <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                  Ola, {profile.nome}! 💪
                </h1>
                <p className="max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
                  {getGoalLabel(profile.objetivo)} · {getLevelLabel(profile.nivel)} · {profile.dias_treino_semana} dias/semana
                </p>
              </div>
            </div>

            <form action={signOutAction}>
              <Button className="h-11 rounded-full px-5" type="submit" variant="outline">
                Sair
              </Button>
            </form>
          </div>
        </section>

        <section className="mt-8 rounded-[2rem] border border-white/10 bg-white/5 p-8 text-center shadow-2xl shadow-violet-950/20 backdrop-blur sm:p-12">
          <div className="mx-auto flex max-w-2xl flex-col items-center gap-5">
            <div className="inline-flex size-14 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-500/25 to-indigo-500/20 text-violet-100">
              <Sparkles className="size-6" />
            </div>
            <div className="space-y-3">
              <h2 className="text-2xl font-semibold text-white sm:text-3xl">
                Voce ainda nao tem um plano de treino
              </h2>
              <p className="text-sm leading-7 text-slate-300 sm:text-base">
                Gere seu primeiro plano com IA para liberar o acompanhamento diario, progresso visual e a rotina completa dos proximos 30 dias.
              </p>
            </div>
            <Link
              className="inline-flex h-14 items-center justify-center rounded-[1.25rem] bg-gradient-to-r from-violet-500 via-fuchsia-500 to-indigo-500 px-8 text-sm font-semibold text-white shadow-[0_24px_80px_-28px_rgba(139,92,246,0.95)] transition hover:brightness-110"
              href="/dashboard/new-plan"
            >
              Gerar meu primeiro plano
            </Link>
          </div>
        </section>
      </main>
    );
  }

  const planContent = parseStoredPlanContent(activePlan.treinos);

  if (!planContent) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-10 sm:px-6 lg:px-8">
        <section className="rounded-[2rem] border border-rose-400/20 bg-rose-500/10 p-8 text-rose-100 backdrop-blur">
          Nao foi possivel ler o plano ativo. Gere um novo plano para continuar.
        </section>
      </main>
    );
  }

  const checkinsResult = await supabase
    .from("checkins")
    .select("id, day_number, completed_at, plan_id, treino_realizado, user_id, created_at")
    .eq("user_id", user.id)
    .eq("plan_id", activePlan.id)
    .order("day_number", { ascending: true });

  const checkins = (checkinsResult.data ?? []) as CheckinRow[];
  const completedDays = new Set(checkins.map((checkin) => checkin.day_number));
  const currentDayNumber = getCurrentDayNumber(activePlan.data_inicio, activePlan.duracao_dias);
  const displayDayNumber = Math.min(currentDayNumber, activePlan.duracao_dias);
  const progress = Math.round((completedDays.size / activePlan.duracao_dias) * 100);
  const todayCompleted = completedDays.has(displayDayNumber);
  const currentCalendarDay =
    planContent.calendario_30_dias.find((day) => day.day_number === displayDayNumber) ??
    planContent.calendario_30_dias[0];
  const isRestDay = currentCalendarDay.day_type === "descanso";

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-10 sm:px-6 lg:px-8">
      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <article className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl shadow-violet-950/20 backdrop-blur sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-3">
              <p className="text-sm uppercase tracking-[0.22em] text-violet-200/80">Dashboard</p>
              <div className="space-y-2">
                <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                  Ola, {profile.nome}! 💪
                </h1>
                <p className="text-base text-violet-100 sm:text-lg">{getMotivationMessage(progress)}</p>
                <p className="max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
                  {getGoalLabel(profile.objetivo)} · {getLevelLabel(profile.nivel)} · {profile.dias_treino_semana} dias/semana
                </p>
              </div>
            </div>

            <form action={signOutAction}>
              <Button className="h-11 rounded-full px-5" type="submit" variant="outline">
                Sair
              </Button>
            </form>
          </div>
        </article>

        <article className="rounded-[2rem] border border-white/10 bg-slate-950/50 p-6 shadow-2xl shadow-violet-950/20 backdrop-blur sm:p-8">
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm uppercase tracking-[0.18em] text-slate-400">Plano ativo</p>
              <h2 className="text-2xl font-semibold text-white">{activePlan.titulo}</h2>
              <p className="text-sm leading-6 text-slate-300">Dia {displayDayNumber} de {activePlan.duracao_dias}</p>
            </div>

            <Link
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/10 bg-white/6 px-4 text-sm font-medium text-white transition hover:border-violet-400/40 hover:bg-violet-500/10"
              href="/dashboard/chat"
            >
              <MessageCircle className="size-4" />
              Falar com o FitAI
            </Link>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm text-slate-300">
                <span>Progresso</span>
                <span>{progress}%</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-white/8">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-indigo-500 transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        </article>
      </section>

      <section className="mt-8 rounded-[2rem] border border-white/10 bg-white/5 p-5 shadow-2xl shadow-violet-950/20 backdrop-blur sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.18em] text-slate-400">Seus 30 dias</p>
            <h2 className="mt-1 text-xl font-semibold text-white">Calendario do plano</h2>
          </div>
          <p className="text-xs uppercase tracking-[0.16em] text-slate-500">Hoje: {todayIso}</p>
        </div>

        <div className="grid grid-cols-7 gap-2 sm:gap-3">
          {planContent.calendario_30_dias.map((day) => {
            const status = buildDayStatus(
              day.day_number,
              activePlan.duracao_dias,
              completedDays,
              displayDayNumber,
            );

            return (
              <div
                className={cn(
                  "relative flex aspect-square min-h-11 flex-col items-center justify-center rounded-2xl border text-center transition",
                  status === "done" && "border-emerald-400/35 bg-emerald-500/20 text-emerald-50",
                  status === "today" && "border-violet-400 bg-violet-500/18 text-white shadow-[0_0_0_1px_rgba(167,139,250,0.4)] animate-pulse",
                  status === "missed" && day.day_type === "treino" && "border-rose-400/20 bg-rose-500/10 text-rose-100",
                  status === "missed" && day.day_type === "descanso" && "border-sky-400/15 bg-sky-500/10 text-sky-100",
                  status === "future" && "border-white/10 bg-white/5 text-slate-400",
                )}
                key={day.day_number}
                title={`Dia ${day.day_number}: ${day.title}`}
              >
                <span className="text-xs uppercase tracking-[0.14em] opacity-75">{day.day_number}</span>
                <span className="mt-1 text-lg font-semibold leading-none">
                  {status === "done" ? "✓" : day.day_type === "descanso" ? "•" : ""}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-8 flex flex-col gap-4 rounded-[2rem] border border-white/10 bg-gradient-to-br from-violet-500/15 via-transparent to-indigo-500/10 p-6 shadow-2xl shadow-violet-950/20 backdrop-blur sm:p-8">
        <div className="space-y-2">
          <p className="text-sm uppercase tracking-[0.18em] text-violet-200/80">Acao do dia</p>
          <h2 className="text-2xl font-semibold text-white">{currentCalendarDay.title}</h2>
          <p className="max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">{currentCalendarDay.tip}</p>
        </div>

        {!todayCompleted && !isRestDay ? (
          <Link
            className="inline-flex h-14 items-center justify-center rounded-[1.25rem] bg-gradient-to-r from-violet-500 via-fuchsia-500 to-indigo-500 px-8 text-sm font-semibold text-white shadow-[0_24px_80px_-28px_rgba(139,92,246,0.95)] transition hover:brightness-110"
            href="/dashboard/workout"
          >
            Treinar agora
          </Link>
        ) : null}

        {todayCompleted ? (
          <button
            className="inline-flex h-14 items-center justify-center gap-2 rounded-[1.25rem] border border-emerald-400/25 bg-emerald-500/15 px-8 text-sm font-semibold text-emerald-50 opacity-90"
            disabled
            type="button"
          >
            <Check className="size-4" />
            Treino concluido ✓
          </button>
        ) : null}

        {isRestDay ? (
          <button
            className="inline-flex h-14 items-center justify-center rounded-[1.25rem] border border-sky-400/20 bg-sky-500/10 px-8 text-sm font-semibold text-sky-100 opacity-90"
            disabled
            type="button"
          >
            Hoje e descanso ativo
          </button>
        ) : null}
      </section>
    </main>
  );
}


