import Link from "next/link";
import { Dumbbell } from "lucide-react";
import type { ReactNode } from "react";

interface AuthShellProps {
  children: ReactNode;
  description: string;
  footer: ReactNode;
  title: string;
}

export function AuthShell({ children, description, footer, title }: AuthShellProps) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-16 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.18),transparent_35%)]" />
      <div className="relative w-full max-w-md rounded-[2rem] border border-white/10 bg-slate-950/75 p-6 shadow-2xl shadow-violet-950/30 backdrop-blur sm:p-8">
        <div className="mb-8 flex flex-col items-center gap-4 text-center">
          <Link className="inline-flex items-center gap-2 text-white" href="/">
            <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-200">
              <Dumbbell className="size-5" />
            </span>
            <span className="text-2xl font-semibold tracking-tight">FitAI</span>
          </Link>
          <div className="space-y-2">
            <h1 className="text-3xl font-semibold tracking-tight text-white">{title}</h1>
            <p className="text-sm leading-6 text-slate-400">{description}</p>
          </div>
        </div>

        {children}

        <div className="mt-6 text-center text-sm text-slate-400">{footer}</div>
      </div>
    </main>
  );
}
