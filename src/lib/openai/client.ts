import "server-only";

import OpenAI from "openai";

import { openaiEnv } from "@/lib/openai/env";

export const openai = new OpenAI({
  apiKey: openaiEnv.apiKey,
});
