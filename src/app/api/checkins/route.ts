import { NextResponse } from "next/server";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import { getTodayIsoDate } from "@/lib/plans/runtime";

const createCheckinSchema = z.object({
  dayNumber: z.number().int().min(1).max(30),
  planId: z.number().int().positive(),
  treinoRealizado: z.string().trim().min(3).max(120),
});

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ message: "Nao autenticado." }, { status: 401 });
  }

  const parsedBody = createCheckinSchema.safeParse(await request.json().catch(() => null));

  if (!parsedBody.success) {
    return NextResponse.json({ message: "Payload invalido." }, { status: 400 });
  }

  const { dayNumber, planId, treinoRealizado } = parsedBody.data;

  const { data: existingCheckin } = await supabase
    .from("checkins")
    .select("id")
    .eq("user_id", user.id)
    .eq("plan_id", planId)
    .eq("day_number", dayNumber)
    .maybeSingle();

  if (existingCheckin) {
    return NextResponse.json({ message: "Voce ja treinou hoje." }, { status: 409 });
  }

  const { error } = await supabase.from("checkins").insert({
    completed_at: getTodayIsoDate(),
    day_number: dayNumber,
    plan_id: planId,
    treino_realizado: treinoRealizado,
    user_id: user.id,
  });

  if (error) {
    return NextResponse.json(
      { message: "Nao foi possivel registrar seu check-in agora." },
      { status: 500 },
    );
  }

  return NextResponse.json({ success: true });
}
