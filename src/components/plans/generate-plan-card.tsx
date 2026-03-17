"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LoaderCircle, Sparkles, Stars } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Database } from "@/lib/supabase/database.types";

type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];

interface GeneratePlanCardProps {
  profile: ProfileRow;
}

export function GeneratePlanCard({ profile }: GeneratePlanCardProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleGeneratePlan() {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/plans/generate", {
        body: JSON.stringify({
          profile: {
            altura_cm: profile.altura_cm,
            dias_treino_semana: profile.dias_treino_semana,
            idade: profile.idade,
            nivel: profile.nivel,
            nome: profile.nome,
            objetivo: profile.objetivo,
            peso_kg: profile.peso_kg,
          },
        }),
        headers: {
          "Content-Type": "application/json",
        },
        method: "POST",
      });

      const payload = (await response.json().catch(() => ({}))) as {
        message?: string;
      };

      if (!response.ok) {
        throw new Error(payload.message ?? "Nao foi possivel gerar o plano agora.");
      }

      router.push("/dashboard");
      router.refresh();
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Nao foi possivel gerar o plano agora.",
      );
      setIsLoading(false);
    }
  }

  return (
    <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-[0_35px_90px_-45px_rgba(139,92,246,0.85)] backdrop-blur-xl sm:p-8">
      <div className="flex flex-col gap-6">
        <div className="space-y-3">
          <div className="inline-flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-400/30 to-indigo-400/20 text-violet-100 shadow-lg shadow-violet-950/30">
            <Stars className="size-5" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-semibold text-white sm:text-3xl">
              Seu plano de 30 dias esta pronto para nascer
            </h2>
            <p className="max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
              A IA vai usar seu objetivo, seu nivel e sua disponibilidade semanal para montar uma rotina completa, com aquecimento, exercicios e dicas de execucao.
            </p>
          </div>
        </div>

        <Button
          className="h-16 rounded-[1.5rem] bg-gradient-to-r from-violet-500 via-fuchsia-500 to-indigo-500 px-6 text-base font-semibold text-white shadow-[0_24px_80px_-28px_rgba(139,92,246,0.95)] transition hover:scale-[1.01] hover:brightness-110"
          disabled={isLoading}
          onClick={handleGeneratePlan}
          type="button"
        >
          {isLoading ? (
            <LoaderCircle className="size-5 animate-spin" />
          ) : (
            <Sparkles className="size-5" />
          )}
          {isLoading ? "A IA esta montando seu treino..." : "Gerar meu plano com IA"}
        </Button>

        {isLoading ? (
          <div className="rounded-[1.5rem] border border-violet-400/20 bg-violet-500/10 px-5 py-4 text-sm text-violet-100">
            <div className="flex items-center gap-3">
              <span className="inline-flex gap-1">
                <span className="size-2 rounded-full bg-violet-200 animate-bounce [animation-delay:-0.2s]" />
                <span className="size-2 rounded-full bg-violet-200 animate-bounce [animation-delay:-0.1s]" />
                <span className="size-2 rounded-full bg-violet-200 animate-bounce" />
              </span>
              A IA esta analisando seu perfil e organizando a divisao ideal da semana.
            </div>
          </div>
        ) : null}

        {error ? (
          <div className="rounded-[1.5rem] border border-rose-400/30 bg-rose-500/10 px-5 py-4 text-sm text-rose-100">
            {error}
          </div>
        ) : null}
      </div>
    </div>
  );
}
