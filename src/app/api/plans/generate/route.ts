import { NextResponse } from "next/server";
import { z } from "zod";

import { generatePlanWithRetry } from "@/lib/plans/generator";
import {
  buildThirtyDaySchedule,
  type ProfileRow,
  type StoredPlanContent,
} from "@/lib/plans/schema";
import { createClient } from "@/lib/supabase/server";
import type { Json } from "@/lib/supabase/database.types";
import { onboardingSchema } from "@/lib/validations/onboarding";

const requestSchema = z.object({
  profile: onboardingSchema.optional(),
});

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ message: "Nao autenticado." }, { status: 401 });
    }

    const body = requestSchema.safeParse(await request.json().catch(() => ({})));
    if (!body.success) {
      return NextResponse.json({ message: "Payload invalido." }, { status: 400 });
    }

    const { data: storedProfile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    const profile = (body.data.profile ?? storedProfile) as ProfileRow | null;

    if (!profile) {
      return NextResponse.json(
        { message: "Preencha seu onboarding antes de gerar um plano." },
        { status: 400 },
      );
    }

    const aiPlan = await generatePlanWithRetry(profile);
    const storedContent: StoredPlanContent = {
      calendario_30_dias: buildThirtyDaySchedule(aiPlan),
      generated_at: new Date().toISOString(),
      perfil_utilizado: {
        altura_cm: profile.altura_cm,
        dias_treino_semana: profile.dias_treino_semana,
        idade: profile.idade,
        nivel: profile.nivel,
        nome: profile.nome,
        objetivo: profile.objetivo,
        peso_kg: profile.peso_kg,
      },
      treinos_semanais: aiPlan.treinos,
    };

    const { error: deactivateError } = await supabase
      .from("plans")
      .update({ is_active: false })
      .eq("user_id", user.id)
      .eq("is_active", true);

    if (deactivateError) {
      return NextResponse.json(
        { message: "Nao foi possivel desativar os planos anteriores." },
        { status: 500 },
      );
    }

    const today = new Date().toISOString().slice(0, 10);
    const planPayload = {
      data_inicio: today,
      descricao: aiPlan.descricao,
      duracao_dias: 30,
      is_active: true,
      titulo: aiPlan.titulo,
      treinos: storedContent as unknown as Json,
      user_id: user.id,
    };

    const { data: insertedPlan, error: insertError } = await supabase
      .from("plans")
      .insert(planPayload)
      .select("id")
      .single();

    if (insertError) {
      return NextResponse.json(
        { message: "Nao foi possivel salvar o plano gerado." },
        { status: 500 },
      );
    }

    return NextResponse.json({ planId: insertedPlan.id, success: true });
  } catch (error) {
    const message =
      error instanceof Error && error.message.includes("OPENAI_API_KEY")
        ? "Configure OPENAI_API_KEY no arquivo .env antes de gerar o plano."
        : "A IA nao conseguiu montar o plano agora. Tente novamente.";

    return NextResponse.json({ message }, { status: 500 });
  }
}
