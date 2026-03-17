function getSupabaseEnv(name: "NEXT_PUBLIC_SUPABASE_URL" | "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }

  return value;
}

export const supabaseEnv = {
  publishableKey: getSupabaseEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
  url: getSupabaseEnv("NEXT_PUBLIC_SUPABASE_URL"),
};

