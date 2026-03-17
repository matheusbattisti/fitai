import Link from "next/link";
import { ArrowRight, CalendarDays, Dumbbell, ShieldCheck, Sparkles } from "lucide-react";

import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col justify-center px-4 py-16 sm:px-6 lg:px-8">
      <section className="grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-muted-foreground backdrop-blur">
            <Sparkles className="size-4 text-violet-300" />
            Supabase Auth configurado para browser e servidor
          </div>
          <div className="space-y-4">
            <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
              FitAI com autenticacao protegida, onboarding e dashboard prontos para teste.
            </h1>
            <p className="max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
              Login, cadastro e redirecionamentos ja estao ligados ao Supabase Auth com middleware protegendo as rotas privadas.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-slate-950 transition hover:bg-slate-200"
              href={user ? "/dashboard" : "/login"}
            >
              {user ? "Abrir dashboard" : "Entrar"}
              <ArrowRight className="size-4" />
            </Link>
            <Link
              className="inline-flex h-11 items-center justify-center rounded-full border border-white/15 bg-white/5 px-6 text-sm font-medium text-white transition hover:bg-white/10"
              href={user ? "/onboarding" : "/register"}
            >
              {user ? "Ir para onboarding" : "Criar conta"}
            </Link>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <article className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl shadow-violet-950/20 backdrop-blur">
            <div className="mb-4 flex size-11 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-200">
              <ShieldCheck className="size-5" />
            </div>
            <h2 className="text-lg font-medium">Rotas protegidas</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Quem nao esta autenticado nao acessa `/dashboard` nem `/onboarding`.
            </p>
          </article>

          <article className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl shadow-indigo-950/20 backdrop-blur">
            <div className="mb-4 flex size-11 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-200">
              <CalendarDays className="size-5" />
            </div>
            <h2 className="text-lg font-medium">Fluxo claro</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Login leva ao dashboard e cadastro mira o onboarding com o mesmo Supabase Auth.
            </p>
          </article>

          <article className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl shadow-fuchsia-950/20 backdrop-blur sm:col-span-2 lg:col-span-1">
            <div className="mb-4 flex size-11 items-center justify-center rounded-2xl bg-fuchsia-500/15 text-fuchsia-200">
              <Dumbbell className="size-5" />
            </div>
            <h2 className="text-lg font-medium">Design dark</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Telas centralizadas, glow violet no fundo e componentes visuais alinhados ao Shadcn.
            </p>
          </article>
        </div>
      </section>
    </main>
  );
}
