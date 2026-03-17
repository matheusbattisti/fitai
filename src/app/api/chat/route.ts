import { NextResponse } from "next/server";
import { z } from "zod";

import { openai } from "@/lib/openai/client";
import { openaiEnv } from "@/lib/openai/env";
import { parseStoredPlanContent } from "@/lib/plans/schema";
import type { Json } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";

interface ChatProfileContext {
  altura_cm: number;
  dias_treino_semana: number;
  idade: number;
  nivel: string;
  nome: string;
  objetivo: string;
  peso_kg: number;
}

interface ChatPlanContext {
  descricao: string | null;
  duracao_dias: number;
  titulo: string;
  treinos: Json;
}

const chatMessageSchema = z.object({
  content: z.string().trim().min(1).max(2000),
  role: z.enum(["user", "assistant"]),
});

const chatRequestSchema = z.object({
  messages: z.array(chatMessageSchema).min(1).max(24),
});

function buildSystemPrompt(profile: ChatProfileContext, plan: ChatPlanContext) {
  const parsedPlan = parseStoredPlanContent(plan.treinos);

  if (!parsedPlan) {
    return null;
  }

  const workoutsContext = parsedPlan.treinos_semanais.map((workout, index) => ({
    chave: workout.chave,
    dica_do_dia: workout.dica_do_dia,
    exercicios: workout.exercicios.map((exercise) => ({
      aquecimento: exercise.aquecimento,
      descanso_segundos: exercise.descanso_segundos,
      dica_execucao: exercise.dica_execucao,
      nome: exercise.nome,
      repeticoes: exercise.repeticoes,
      series: exercise.series,
    })),
    foco: workout.foco,
    ordem: index + 1,
    titulo: workout.titulo,
  }));

  return [
    "Voce e o personal trainer virtual FitAI.",
    "Seja motivador, direto, claro e humano.",
    "Use emojis com moderacao e sempre responda em portugues brasileiro.",
    "Voce conhece o perfil completo do aluno e todos os exercicios do plano atual dele.",
    "Pode explicar execucao, postura, progressao, regressao, tecnicas basicas, aquecimento, descanso e variacoes.",
    "Pode ajudar com duvidas basicas de alimentacao, mas sempre avise que isso nao substitui um nutricionista.",
    "Nao invente exercicios que fujam muito do objetivo e do nivel do aluno sem explicar que e uma sugestao opcional.",
    "Se a pergunta envolver dor forte, lesao ou tema clinico, recomende avaliacao profissional presencial.",
    "Mantenha respostas praticas e organizadas para leitura confortavel no celular.",
    `Perfil do aluno: ${JSON.stringify(profile)}.`,
    `Plano ativo: ${JSON.stringify({ descricao: plan.descricao, duracao_dias: plan.duracao_dias, titulo: plan.titulo })}.`,
    `Treinos semanais do aluno: ${JSON.stringify(workoutsContext)}.`,
  ].join(" ");
}

function buildConversationTranscript(messages: Array<{ content: string; role: "assistant" | "user" }>) {
  return messages
    .map((message) => `${message.role === "user" ? "Aluno" : "FitAI"}: ${message.content}`)
    .join("\n\n");
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ message: "Nao autenticado." }, { status: 401 });
    }

    const body = chatRequestSchema.safeParse(await request.json().catch(() => ({})));

    if (!body.success) {
      return NextResponse.json({ message: "Payload invalido." }, { status: 400 });
    }

    const [{ data: rawProfile }, { data: rawActivePlan }] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
      supabase
        .from("plans")
        .select("titulo, descricao, duracao_dias, treinos")
        .eq("user_id", user.id)
        .eq("is_active", true)
        .maybeSingle(),
    ]);

    const profile = rawProfile as ChatProfileContext | null;
    const activePlan = rawActivePlan as ChatPlanContext | null;

    if (!profile) {
      return NextResponse.json({ message: "Complete seu perfil antes de usar o chat." }, { status: 400 });
    }

    if (!activePlan) {
      return NextResponse.json({ message: "Gere um plano de treino antes de conversar com o FitAI." }, { status: 400 });
    }

    const systemPrompt = buildSystemPrompt(profile, activePlan);

    if (!systemPrompt) {
      return NextResponse.json({ message: "Nao foi possivel ler o plano ativo." }, { status: 500 });
    }

    const transcript = buildConversationTranscript(body.data.messages);

    const stream = await openai.responses.create({
      instructions: systemPrompt,
      input: [
        {
          content: [
            {
              text: [
                "Considere o historico abaixo e responda apenas a ultima mensagem do aluno.",
                transcript,
              ].join("\n\n"),
              type: "input_text",
            },
          ],
          role: "user",
          type: "message",
        },
      ],
      model: openaiEnv.model,
      stream: true,
      temperature: 0.7,
    });

    const encoder = new TextEncoder();

    const responseStream = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          for await (const event of stream) {
            if (event.type === "response.output_text.delta") {
              controller.enqueue(encoder.encode(event.delta));
            }
          }

          controller.close();
        } catch {
          controller.error(new Error("Falha ao transmitir a resposta da IA."));
        }
      },
    });

    return new Response(responseStream, {
      headers: {
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "Content-Type": "text/plain; charset=utf-8",
      },
    });
  } catch (error) {
    const message =
      error instanceof Error && error.message.includes("OPENAI_API_KEY")
        ? "Configure OPENAI_API_KEY no arquivo .env antes de usar o chat."
        : error instanceof Error && error.message
          ? error.message
          : "Nao foi possivel iniciar a conversa com o FitAI agora.";

    return NextResponse.json({ message }, { status: 500 });
  }
}
