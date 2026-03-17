function getOpenAIEnv(name: "OPENAI_API_KEY"): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }

  return value;
}

export const openaiEnv = {
  apiKey: getOpenAIEnv("OPENAI_API_KEY"),
  model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
};
