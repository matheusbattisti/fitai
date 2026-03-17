import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Trophy } from "lucide-react";

import { WorkoutSession } from "@/components/workout/workout-session";
import { getCurrentDayNumber, getWorkoutForDay } from "@/lib/plans/runtime";
import { parseStoredPlanContent } from "@/lib/plans/schema";
import { createClient } from "@/lib/supabase/server";

export default async function WorkoutPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: activePlan } = await supabase
    .from("plans")
    .select("id, titulo, duracao_dias, data_inicio, treinos")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .maybeSingle();

  if (!activePlan) {
    redirect("/dashboard/new-plan");
  }

  const content = parseStoredPlanContent(activePlan.treinos);

  if (!content) {
    redirect("/dashboard");
  }

  const currentDayNumber = getCurrentDayNumber(
    activePlan.data_inicio,
    activePlan.duracao_dias,
  );
  const todayWorkout = getWorkoutForDay(content.treinos_semanais, currentDayNumber);

  if (!todayWorkout) {
    redirect("/dashboard");
  }

  const { data: todayCheckin } = await supabase
    .from("checkins")
    .select("id")
    .eq("user_id", user.id)
    .eq("plan_id", activePlan.id)
    .eq("day_number", currentDayNumber)
    .maybeSingle();

  if (todayCheckin) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-4 py-8 sm:px-6">
        <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl shadow-violet-950/20 backdrop-blur sm:p-8">
          <Link
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/10 px-5 text-sm font-medium text-white transition hover:bg-white/15"
            href="/dashboard"
          >
            <ArrowLeft className="size-4" />
            Voltar ao dashboard
          </Link>

          <div className="mt-8 text-center">
            <div className="mx-auto flex size-18 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-100">
              <Trophy className="size-8" />
            </div>
            <h1 className="mt-5 text-3xl font-semibold text-white">Voce ja treinou hoje!</h1>
            <p className="mt-3 text-sm leading-7 text-slate-300 sm:text-base">
              Descanse e volte amanha 🏆
            </p>
          </div>
        </section>
      </main>
    );
  }

  return (
    <WorkoutSession
      dayNumber={currentDayNumber}
      planDuration={activePlan.duracao_dias}
      planId={activePlan.id}
      workout={todayWorkout}
    />
  );
}

