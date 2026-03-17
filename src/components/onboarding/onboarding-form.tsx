"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Check, LoaderCircle } from "lucide-react";
import { useForm, type Resolver } from "react-hook-form";

import { saveProfileAction } from "@/app/onboarding/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  onboardingSchema,
  type OnboardingFormValues,
} from "@/lib/validations/onboarding";

const steps = [
  {
    description: "Conte o basico para personalizarmos seu plano.",
    title: "Sobre voce",
  },
  {
    description: "Escolha a direcao principal da sua jornada.",
    title: "Seu objetivo",
  },
  {
    description: "Defina seu ritmo para montar a progressao ideal.",
    title: "Nivel e frequencia",
  },
] as const;

const goalOptions = [
  {
    description: "Perder gordura e definir o corpo",
    emoji: "🔥",
    title: "Emagrecer",
    value: "emagrecer",
  },
  {
    description: "Aumentar massa muscular e forca",
    emoji: "💪",
    title: "Ganhar massa",
    value: "ganhar massa",
  },
  {
    description: "Melhorar resistencia e saude geral",
    emoji: "🏃",
    title: "Condicionamento",
    value: "condicionamento",
  },
] as const;

const levelOptions = [
  {
    description: "Comecei a pouco tempo ou estou voltando",
    emoji: "🌱",
    title: "Iniciante",
    value: "iniciante",
  },
  {
    description: "Treino ha alguns meses com regularidade",
    emoji: "💪",
    title: "Intermediario",
    value: "intermediario",
  },
  {
    description: "Treino ha anos e quero intensificar",
    emoji: "🔥",
    title: "Avancado",
    value: "avancado",
  },
] as const;

const daysOptions = [2, 3, 4, 5, 6] as const;

const stepFields: Array<Array<keyof OnboardingFormValues>> = [
  ["nome", "idade", "peso_kg", "altura_cm"],
  ["objetivo"],
  ["nivel", "dias_treino_semana"],
];

export function OnboardingForm() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const form = useForm<OnboardingFormValues>({
    defaultValues: {
      altura_cm: undefined,
      dias_treino_semana: undefined,
      idade: undefined,
      nivel: undefined,
      nome: "",
      objetivo: undefined,
      peso_kg: undefined,
    },
    resolver: zodResolver(onboardingSchema) as unknown as Resolver<OnboardingFormValues>,
  });

  const progress = ((currentStep + 1) / steps.length) * 100;
  const watchedGoal = form.watch("objetivo");
  const watchedLevel = form.watch("nivel");
  const watchedDays = form.watch("dias_treino_semana");

  async function handleNextStep() {
    setFeedback(null);

    const isValid = await form.trigger(stepFields[currentStep], {
      shouldFocus: true,
    });

    if (!isValid) {
      return;
    }

    setCurrentStep((previous) => Math.min(previous + 1, steps.length - 1));
  }

  function handlePreviousStep() {
    setFeedback(null);
    setCurrentStep((previous) => Math.max(previous - 1, 0));
  }

  const onSubmit = form.handleSubmit((values) => {
    setFeedback(null);

    startTransition(async () => {
      const result = await saveProfileAction(values);

      if (!result.success) {
        setFeedback(result.message);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    });
  });

  return (
    <form className="space-y-8" onSubmit={onSubmit}>
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs uppercase tracking-[0.22em] text-slate-400">
          <span>
            Etapa {currentStep + 1} de {steps.length}
          </span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-white/8">
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-400 via-fuchsia-400 to-indigo-400 transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="min-h-[27rem] overflow-hidden rounded-[1.75rem] border border-white/10 bg-slate-950/45 p-6 shadow-[0_30px_90px_-40px_rgba(139,92,246,0.65)] backdrop-blur md:p-8">
        <div className="mb-8 space-y-2">
          <p className="text-sm uppercase tracking-[0.18em] text-violet-200/80">
            {steps[currentStep].title}
          </p>
          <h2 className="text-2xl font-semibold text-white sm:text-3xl">
            {steps[currentStep].title}
          </h2>
          <p className="max-w-2xl text-sm leading-6 text-slate-300">
            {steps[currentStep].description}
          </p>
        </div>

        <div className="animate-in fade-in-0 slide-in-from-right-4 duration-300" key={currentStep}>
          {currentStep === 0 ? (
            <div className="grid gap-5 md:grid-cols-2">
              <FieldError error={form.formState.errors.nome?.message}>
                <Label htmlFor="nome">Nome</Label>
                <Input
                  id="nome"
                  placeholder="Como voce prefere ser chamado"
                  {...form.register("nome")}
                />
              </FieldError>

              <FieldError error={form.formState.errors.idade?.message}>
                <Label htmlFor="idade">Idade</Label>
                <Input
                  id="idade"
                  inputMode="numeric"
                  max={100}
                  min={12}
                  placeholder="Ex.: 29"
                  type="number"
                  {...form.register("idade", { valueAsNumber: true })}
                />
              </FieldError>

              <FieldError error={form.formState.errors.peso_kg?.message}>
                <Label htmlFor="peso_kg">Peso (kg)</Label>
                <Input
                  id="peso_kg"
                  inputMode="decimal"
                  max={300}
                  min={30}
                  placeholder="Ex.: 72.5"
                  step="0.1"
                  type="number"
                  {...form.register("peso_kg", { valueAsNumber: true })}
                />
              </FieldError>

              <FieldError error={form.formState.errors.altura_cm?.message}>
                <Label htmlFor="altura_cm">Altura (cm)</Label>
                <Input
                  id="altura_cm"
                  inputMode="numeric"
                  max={250}
                  min={120}
                  placeholder="Ex.: 175"
                  type="number"
                  {...form.register("altura_cm", { valueAsNumber: true })}
                />
              </FieldError>
            </div>
          ) : null}

          {currentStep === 1 ? (
            <div className="space-y-3">
              <div className="grid gap-4 md:grid-cols-3">
                {goalOptions.map((option) => {
                  const isSelected = watchedGoal === option.value;

                  return (
                    <button
                      className={cn(
                        "group rounded-[1.5rem] border bg-white/5 p-5 text-left transition duration-300 hover:-translate-y-1 hover:bg-white/8",
                        isSelected
                          ? "border-violet-400 bg-violet-500/10 shadow-[0_18px_50px_-25px_rgba(139,92,246,0.85)]"
                          : "border-white/10 hover:border-violet-300/40",
                      )}
                      key={option.value}
                      onClick={() => {
                        form.setValue("objetivo", option.value, {
                          shouldDirty: true,
                          shouldTouch: true,
                          shouldValidate: true,
                        });
                        setFeedback(null);
                      }}
                      type="button"
                    >
                      <div className="mb-4 flex items-center justify-between">
                        <span className="text-3xl">{option.emoji}</span>
                        {isSelected ? (
                          <span className="rounded-full border border-violet-300/40 bg-violet-400/20 p-2 text-violet-100">
                            <Check className="size-4" />
                          </span>
                        ) : null}
                      </div>
                      <h3 className="text-lg font-semibold text-white">{option.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-slate-300">
                        {option.description}
                      </p>
                    </button>
                  );
                })}
              </div>

              {form.formState.errors.objetivo ? (
                <p className="text-sm text-rose-300">
                  {form.formState.errors.objetivo.message}
                </p>
              ) : null}
            </div>
          ) : null}

          {currentStep === 2 ? (
            <div className="space-y-8">
              <div className="space-y-3">
                <p className="text-sm font-medium text-slate-200">Seu nivel atual</p>
                <div className="grid gap-4 md:grid-cols-3">
                  {levelOptions.map((option) => {
                    const isSelected = watchedLevel === option.value;

                    return (
                      <button
                        className={cn(
                          "group rounded-[1.5rem] border bg-white/5 p-5 text-left transition duration-300 hover:-translate-y-1 hover:bg-white/8",
                          isSelected
                            ? "border-violet-400 bg-violet-500/10 shadow-[0_18px_50px_-25px_rgba(139,92,246,0.85)]"
                            : "border-white/10 hover:border-violet-300/40",
                        )}
                        key={option.value}
                        onClick={() => {
                          form.setValue("nivel", option.value, {
                            shouldDirty: true,
                            shouldTouch: true,
                            shouldValidate: true,
                          });
                          setFeedback(null);
                        }}
                        type="button"
                      >
                        <div className="mb-4 flex items-center justify-between">
                          <span className="text-3xl">{option.emoji}</span>
                          {isSelected ? (
                            <span className="rounded-full border border-violet-300/40 bg-violet-400/20 p-2 text-violet-100">
                              <Check className="size-4" />
                            </span>
                          ) : null}
                        </div>
                        <h3 className="text-lg font-semibold text-white">{option.title}</h3>
                        <p className="mt-2 text-sm leading-6 text-slate-300">
                          {option.description}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {form.formState.errors.nivel ? (
                  <p className="text-sm text-rose-300">
                    {form.formState.errors.nivel.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-3">
                <Label>Quantos dias por semana voce pode treinar?</Label>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                  {daysOptions.map((dayCount) => {
                    const isSelected = watchedDays === dayCount;

                    return (
                      <button
                        className={cn(
                          "rounded-2xl border px-4 py-4 text-center transition duration-300 hover:-translate-y-0.5",
                          isSelected
                            ? "border-violet-400 bg-violet-500/12 text-white shadow-[0_16px_40px_-24px_rgba(139,92,246,0.9)]"
                            : "border-white/10 bg-white/5 text-slate-300 hover:border-violet-300/35 hover:bg-white/8",
                        )}
                        key={dayCount}
                        onClick={() => {
                          form.setValue("dias_treino_semana", dayCount, {
                            shouldDirty: true,
                            shouldTouch: true,
                            shouldValidate: true,
                          });
                          setFeedback(null);
                        }}
                        type="button"
                      >
                        <span className="block text-2xl font-semibold">{dayCount}</span>
                        <span className="mt-1 block text-xs uppercase tracking-[0.18em] text-slate-400">
                          dias
                        </span>
                      </button>
                    );
                  })}
                </div>

                {form.formState.errors.dias_treino_semana ? (
                  <p className="text-sm text-rose-300">
                    {form.formState.errors.dias_treino_semana.message}
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {feedback ? (
        <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
          {feedback}
        </div>
      ) : null}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button
          className="h-12 rounded-2xl border-white/15 bg-white/5 px-5 text-white hover:bg-white/10"
          disabled={currentStep === 0 || isPending}
          onClick={handlePreviousStep}
          type="button"
          variant="outline"
        >
          <ArrowLeft className="size-4" />
          Voltar
        </Button>

        {currentStep < steps.length - 1 ? (
          <Button
            className="h-12 rounded-2xl px-6 text-sm font-semibold shadow-[0_20px_60px_-25px_rgba(139,92,246,0.95)]"
            disabled={isPending}
            onClick={handleNextStep}
            type="button"
          >
            Proximo
            <ArrowRight className="size-4" />
          </Button>
        ) : (
          <Button
            className="h-12 rounded-2xl px-6 text-sm font-semibold shadow-[0_20px_60px_-25px_rgba(139,92,246,0.95)]"
            disabled={isPending}
            type="submit"
          >
            {isPending ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <Check className="size-4" />
            )}
            Comecar
          </Button>
        )}
      </div>
    </form>
  );
}

interface FieldErrorProps {
  children: ReactNode;
  error?: string;
}

function FieldError({ children, error }: FieldErrorProps) {
  return (
    <div className="space-y-2">
      {children}
      {error ? <p className="text-sm text-rose-300">{error}</p> : null}
    </div>
  );
}

