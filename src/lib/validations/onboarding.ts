import { z } from "zod";

export const onboardingGoalValues = [
  "emagrecer",
  "ganhar massa",
  "condicionamento",
] as const;

export const onboardingLevelValues = [
  "iniciante",
  "intermediario",
  "avancado",
] as const;

export interface OnboardingFormValues {
  altura_cm: number;
  dias_treino_semana: number;
  idade: number;
  nivel: (typeof onboardingLevelValues)[number];
  nome: string;
  objetivo: (typeof onboardingGoalValues)[number];
  peso_kg: number;
}

function normalizeNumberInput(value: unknown) {
  if (value === "" || value === null || typeof value === "undefined") {
    return undefined;
  }

  if (typeof value === "string") {
    return Number(value);
  }

  return value;
}

const alturaSchema = z.preprocess(
  normalizeNumberInput,
  z
    .number({ error: "Informe sua altura." })
    .min(120, "Informe uma altura entre 120 e 250 cm.")
    .max(250, "Informe uma altura entre 120 e 250 cm."),
);

const diasTreinoSchema = z.preprocess(
  normalizeNumberInput,
  z
    .number({ error: "Escolha quantos dias por semana voce pode treinar." })
    .int("Escolha um numero inteiro de dias.")
    .min(2, "Escolha entre 2 e 6 dias por semana.")
    .max(6, "Escolha entre 2 e 6 dias por semana."),
);

const idadeSchema = z.preprocess(
  normalizeNumberInput,
  z
    .number({ error: "Informe sua idade." })
    .int("Informe uma idade valida.")
    .min(12, "A idade minima e 12 anos.")
    .max(100, "Informe uma idade valida."),
);

const pesoSchema = z.preprocess(
  normalizeNumberInput,
  z
    .number({ error: "Informe seu peso." })
    .min(30, "Informe um peso entre 30 e 300 kg.")
    .max(300, "Informe um peso entre 30 e 300 kg."),
);

export const onboardingSchema = z.object({
  altura_cm: alturaSchema,
  dias_treino_semana: diasTreinoSchema,
  idade: idadeSchema,
  nivel: z.enum(onboardingLevelValues, {
    error: "Selecione seu nivel atual.",
  }),
  nome: z
    .string()
    .trim()
    .min(2, "Informe seu nome.")
    .max(80, "Seu nome deve ter no maximo 80 caracteres."),
  objetivo: z.enum(onboardingGoalValues, {
    error: "Selecione um objetivo.",
  }),
  peso_kg: pesoSchema,
});
