import { zodTextFormat } from "openai/helpers/zod";

import { openai } from "@/lib/openai/client";
import { openaiEnv } from "@/lib/openai/env";
import {
  buildPlanPrompt,
  createAiPlanSchema,
  type AiPlan,
  type ProfileRow,
} from "@/lib/plans/schema";

async function requestPlan(profile: ProfileRow): Promise<AiPlan> {
  const schema = createAiPlanSchema(profile.dias_treino_semana);
  const response = await openai.responses.parse({
    input: [
      {
        content: [
          {
            text: "Voce e um personal trainer profissional. Responda somente com JSON valido no formato solicitado.",
            type: "input_text",
          },
        ],
        role: "system",
      },
      {
        content: [
          {
            text: buildPlanPrompt(profile),
            type: "input_text",
          },
        ],
        role: "user",
      },
    ],
    model: openaiEnv.model,
    text: {
      format: zodTextFormat(schema, "fitai_training_plan"),
    },
  });

  const parsed = response.output_parsed;

  if (!parsed) {
    throw new Error("Structured output ausente.");
  }

  return parsed;
}

export async function generatePlanWithRetry(profile: ProfileRow): Promise<AiPlan> {
  try {
    return await requestPlan(profile);
  } catch {
    return requestPlan(profile);
  }
}
