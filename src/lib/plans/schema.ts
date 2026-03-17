import { z } from "zod";

import type { Database } from "@/lib/supabase/database.types";

export type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];

const exerciseSchema = z.object({
  aquecimento: z.boolean(),
  descanso_segundos: z.number().int().min(15).max(240),
  dica_execucao: z.string().trim().min(12).max(220),
  nome: z.string().trim().min(3).max(120),
  repeticoes: z.string().trim().min(1).max(40),
  series: z.string().trim().min(1).max(20),
});

const workoutSchema = z
  .object({
    chave: z.string().trim().min(3).max(30),
    dica_do_dia: z.string().trim().min(12).max(240),
    exercicios: z.array(exerciseSchema).min(5).max(7),
    foco: z.string().trim().min(3).max(120),
    titulo: z.string().trim().min(3).max(120),
  })
  .superRefine((workout, ctx) => {
    if (!workout.exercicios[0]?.aquecimento) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "O primeiro exercicio deve ser um aquecimento.",
        path: ["exercicios", 0, "aquecimento"],
      });
    }

    workout.exercicios.slice(1).forEach((exercise, index) => {
      if (exercise.aquecimento) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Somente o primeiro exercicio deve ser marcado como aquecimento.",
          path: ["exercicios", index + 1, "aquecimento"],
        });
      }
    });
  });

export function createAiPlanSchema(trainingDays: number) {
  return z.object({
    descricao: z.string().trim().min(40).max(500),
    duracao_dias: z.literal(30),
    titulo: z.string().trim().min(6).max(120),
    treinos: z
      .array(workoutSchema)
      .length(trainingDays, `Gere exatamente ${trainingDays} treinos unicos.`),
  });
}

export type AiPlan = z.infer<ReturnType<typeof createAiPlanSchema>>;
export type WeeklyWorkout = z.infer<typeof workoutSchema>;
export type Exercise = z.infer<typeof exerciseSchema>;

export interface PlanCalendarDay {
  day_number: number;
  day_type: "descanso" | "treino";
  focus: string;
  tip: string;
  title: string;
  workout_key: string | null;
}

export interface StoredPlanContent {
  calendario_30_dias: PlanCalendarDay[];
  generated_at: string;
  perfil_utilizado: {
    altura_cm: number;
    dias_treino_semana: number;
    idade: number;
    nivel: ProfileRow["nivel"];
    nome: string;
    objetivo: ProfileRow["objetivo"];
    peso_kg: number;
  };
  treinos_semanais: AiPlan["treinos"];
}

const planCalendarDaySchema: z.ZodType<PlanCalendarDay> = z.object({
  day_number: z.number().int().min(1).max(30),
  day_type: z.enum(["descanso", "treino"]),
  focus: z.string().trim().min(3).max(120),
  tip: z.string().trim().min(12).max(240),
  title: z.string().trim().min(3).max(120),
  workout_key: z.string().trim().min(3).max(30).nullable(),
});

export const storedPlanContentSchema: z.ZodType<StoredPlanContent> = z.object({
  calendario_30_dias: z.array(planCalendarDaySchema).length(30),
  generated_at: z.string().trim().min(10),
  perfil_utilizado: z.object({
    altura_cm: z.number(),
    dias_treino_semana: z.number(),
    idade: z.number(),
    nivel: z.enum(["iniciante", "intermediario", "avancado"]),
    nome: z.string().trim().min(2),
    objetivo: z.enum(["emagrecer", "ganhar massa", "condicionamento"]),
    peso_kg: z.number(),
  }),
  treinos_semanais: z.array(workoutSchema).min(1).max(7),
});

export function parseStoredPlanContent(data: Database["public"]["Tables"]["plans"]["Row"]["treinos"]): StoredPlanContent | null {
  const parsed = storedPlanContentSchema.safeParse(data);
  return parsed.success ? parsed.data : null;
}

export function buildThirtyDaySchedule(plan: AiPlan): PlanCalendarDay[] {
  const trainingDays = plan.treinos.length;

  return Array.from({ length: 30 }, (_, index) => {
    const dayNumber = index + 1;
    const weekDayIndex = index % 7;

    if (weekDayIndex < trainingDays) {
      const workout = plan.treinos[weekDayIndex];

      return {
        day_number: dayNumber,
        day_type: "treino",
        focus: workout.foco,
        tip: workout.dica_do_dia,
        title: workout.titulo,
        workout_key: workout.chave,
      } satisfies PlanCalendarDay;
    }

    return {
      day_number: dayNumber,
      day_type: "descanso",
      focus: "Recuperacao e mobilidade",
      tip: "Faça mobilidade leve, hidrate-se bem e respeite seu sono para chegar melhor ao proximo treino.",
      title: "Descanso ativo",
      workout_key: null,
    } satisfies PlanCalendarDay;
  });
}

function describeGoal(goal: ProfileRow["objetivo"]): string {
  switch (goal) {
    case "emagrecer":
      return "emagrecimento com manutencao de massa magra";
    case "ganhar massa":
      return "hipertrofia e ganho de forca";
    case "condicionamento":
      return "condicionamento fisico e saude geral";
  }
}

function describeLevel(level: ProfileRow["nivel"]): string {
  switch (level) {
    case "iniciante":
      return "iniciante";
    case "intermediario":
      return "intermediario";
    case "avancado":
      return "avancado";
  }
}

export function buildPlanPrompt(profile: ProfileRow): string {
  return [
    "Monte um plano de treino em portugues do Brasil.",
    "Aja como um personal trainer profissional, cuidadoso, objetivo e motivador.",
    `Crie exatamente ${profile.dias_treino_semana} treinos unicos para compor uma rotina semanal que sera repetida ao longo de 30 dias.`,
    "Cada treino precisa ter entre 5 e 7 exercicios.",
    "O primeiro exercicio de cada treino deve ser um aquecimento e precisa vir com aquecimento=true.",
    "Todos os outros exercicios devem ter aquecimento=false.",
    "Para cada exercicio, informe nome, series, repeticoes, descanso_segundos e dica_execucao.",
    "Cada treino deve incluir dica_do_dia, foco e um titulo claro.",
    "Distribua os grupos musculares com equilibrio ao longo da semana conforme o numero de dias de treino.",
    "Adapte volume, intensidade e linguagem para o perfil abaixo.",
    `Objetivo: ${describeGoal(profile.objetivo)}.`,
    `Nivel: ${describeLevel(profile.nivel)}.`,
    `Nome: ${profile.nome}.`,
    `Idade: ${profile.idade} anos.`,
    `Peso: ${profile.peso_kg} kg.`,
    `Altura: ${profile.altura_cm} cm.`,
    `Dias por semana: ${profile.dias_treino_semana}.`,
    "Gere um titulo e uma descricao para um plano de 30 dias.",
    "Nao inclua texto fora do JSON estruturado.",
  ].join(" ");
}
