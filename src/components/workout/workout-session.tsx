"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Check, Circle, Clock3, Dumbbell, Trophy } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { WeeklyWorkout } from "@/lib/plans/schema";

interface WorkoutSessionProps {
  dayNumber: number;
  planDuration: number;
  planId: number;
  workout: WeeklyWorkout;
}

export function WorkoutSession({
  dayNumber,
  planDuration,
  planId,
  workout,
}: WorkoutSessionProps) {
  const router = useRouter();
  const [completedIndexes, setCompletedIndexes] = useState<number[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const totalExercises = workout.exercicios.length;
  const completedCount = completedIndexes.length;
  const allCompleted = completedCount === totalExercises;

  const completedSet = useMemo(() => new Set(completedIndexes), [completedIndexes]);

  function toggleExercise(index: number) {
    setCompletedIndexes((current) =>
      current.includes(index)
        ? current.filter((item) => item !== index)
        : [...current, index].sort((a, b) => a - b),
    );
  }

  async function handleCompleteWorkout() {
    if (!allCompleted || isSubmitting) {
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/checkins", {
        body: JSON.stringify({
          dayNumber,
          planId,
          treinoRealizado: workout.titulo,
        }),
        headers: {
          "Content-Type": "application/json",
        },
        method: "POST",
      });

      const payload = (await response.json().catch(() => ({}))) as {
        message?: string;
      };

      if (!response.ok && response.status !== 409) {
        throw new Error(payload.message ?? "Nao foi possivel concluir o treino agora.");
      }

      setShowCelebration(true);

      window.setTimeout(() => {
        router.push("/dashboard");
        router.refresh();
      }, 2000);
    } catch {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-4 pb-32 pt-6 sm:px-6">
      <section className="rounded-[2rem] border border-white/10 bg-white/5 p-5 shadow-2xl shadow-violet-950/20 backdrop-blur sm:p-6">
        <div className="space-y-3">
          <p className="text-xs uppercase tracking-[0.22em] text-violet-200/80">
            Dia {dayNumber} de {planDuration}
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {workout.titulo}
          </h1>
          <p className="text-sm leading-6 text-slate-300 sm:text-base">{workout.dica_do_dia}</p>
        </div>

        <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-500/10 px-4 py-2 text-sm text-violet-100">
          <Dumbbell className="size-4" />
          {completedCount} de {totalExercises} exercicios
        </div>
      </section>

      <section className="mt-6 space-y-4">
        {workout.exercicios.map((exercise, index) => {
          const isCompleted = completedSet.has(index);

          return (
            <button
              className={cn(
                "w-full rounded-[1.75rem] border p-5 text-left transition active:scale-[0.99]",
                isCompleted
                  ? "border-emerald-400/25 bg-emerald-500/10 opacity-60"
                  : "border-white/10 bg-white/5 hover:border-violet-300/30 hover:bg-white/8",
              )}
              key={`${exercise.nome}-${index}`}
              onClick={() => toggleExercise(index)}
              type="button"
            >
              <div className="flex items-start gap-4">
                <span
                  className={cn(
                    "mt-1 inline-flex size-7 shrink-0 items-center justify-center rounded-full border transition",
                    isCompleted
                      ? "border-emerald-400/40 bg-emerald-500/20 text-emerald-50"
                      : "border-white/15 bg-white/5 text-slate-400",
                  )}
                >
                  {isCompleted ? <Check className="size-4" /> : <Circle className="size-4" />}
                </span>

                <div className="min-w-0 flex-1">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                    {exercise.aquecimento ? "Aquecimento" : `Exercicio ${index + 1}`}
                  </p>
                  <h2
                    className={cn(
                      "mt-1 text-lg font-semibold text-white",
                      isCompleted && "line-through",
                    )}
                  >
                    {exercise.nome}
                  </h2>

                  <div className="mt-4 grid grid-cols-3 gap-2 text-center sm:gap-3">
                    <div className="rounded-2xl border border-white/10 bg-slate-950/45 px-3 py-3">
                      <p className="text-[10px] uppercase tracking-[0.18em] text-slate-500">Series</p>
                      <p className="mt-1 text-sm font-medium text-white">{exercise.series}</p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-slate-950/45 px-3 py-3">
                      <p className="text-[10px] uppercase tracking-[0.18em] text-slate-500">Reps</p>
                      <p className="mt-1 text-sm font-medium text-white">{exercise.repeticoes}</p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-slate-950/45 px-3 py-3">
                      <p className="text-[10px] uppercase tracking-[0.18em] text-slate-500">Descanso</p>
                      <p className="mt-1 inline-flex items-center justify-center gap-1 text-sm font-medium text-white">
                        <Clock3 className="size-3.5" />
                        {exercise.descanso_segundos}s
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-6 text-slate-300">{exercise.dica_execucao}</p>
                </div>
              </div>
            </button>
          );
        })}
      </section>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-white/10 bg-[rgba(10,10,18,0.92)] px-4 py-4 backdrop-blur-xl sm:px-6">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <Button
            className="h-14 w-full rounded-[1.25rem] bg-gradient-to-r from-violet-500 via-fuchsia-500 to-indigo-500 text-base font-semibold text-white shadow-[0_24px_80px_-28px_rgba(139,92,246,0.95)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
            disabled={!allCompleted || isSubmitting}
            onClick={handleCompleteWorkout}
            type="button"
          >
            {isSubmitting ? "Finalizando..." : "Concluir treino"}
          </Button>
        </div>
      </div>

      {showCelebration ? (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/80 px-6 backdrop-blur-sm">
          <div className="relative w-full max-w-sm overflow-hidden rounded-[2rem] border border-violet-300/20 bg-gradient-to-b from-violet-500/25 to-slate-950 p-8 text-center shadow-[0_30px_120px_-40px_rgba(139,92,246,0.9)]">
            <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-violet-200/60 to-transparent" />
            <div className="mx-auto flex size-18 items-center justify-center rounded-full bg-violet-400/20 text-violet-50">
              <Trophy className="size-8" />
            </div>
            <h2 className="mt-5 text-2xl font-semibold text-white">Parabens! 🏆</h2>
            <p className="mt-3 text-sm leading-6 text-slate-200">
              Treino concluido com sucesso. Voce voltou a mais um passo do seu objetivo.
            </p>
            <div className="mt-6 flex justify-center gap-2">
              <span className="size-2 rounded-full bg-violet-200 animate-bounce [animation-delay:-0.2s]" />
              <span className="size-2 rounded-full bg-fuchsia-200 animate-bounce [animation-delay:-0.1s]" />
              <span className="size-2 rounded-full bg-indigo-200 animate-bounce" />
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
