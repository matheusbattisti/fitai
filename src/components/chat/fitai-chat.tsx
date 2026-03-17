"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { LoaderCircle, SendHorizonal, Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";

interface ChatMessage {
  content: string;
  id: string;
  role: "assistant" | "user";
}

const INITIAL_MESSAGE =
  "Fala! Sou seu personal trainer virtual. Pode me perguntar sobre treinos, exercicios, dicas... to aqui pra ajudar! 💪";

function createMessage(role: ChatMessage["role"], content: string): ChatMessage {
  return {
    content,
    id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    role,
  };
}

export function FitAIChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    createMessage("assistant", INITIAL_MESSAGE),
  ]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isStreaming]);

  const canSubmit = useMemo(() => input.trim().length > 0 && !isStreaming, [input, isStreaming]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmed = input.trim();

    if (!trimmed || isStreaming) {
      return;
    }

    const nextUserMessage = createMessage("user", trimmed);
    const assistantMessageId = `assistant-${Date.now()}-stream`;
    const nextMessages = [...messages, nextUserMessage, { id: assistantMessageId, role: "assistant" as const, content: "" }];

    setMessages(nextMessages);
    setInput("");
    setErrorMessage(null);
    setIsStreaming(true);

    try {
      const response = await fetch("/api/chat", {
        body: JSON.stringify({
          messages: nextMessages
            .filter((message) => message.id !== assistantMessageId)
            .map((message) => ({ content: message.content, role: message.role })),
        }),
        headers: {
          "Content-Type": "application/json",
        },
        method: "POST",
      });

      if (!response.ok) {
        const errorBody = (await response.json().catch(() => null)) as { message?: string } | null;
        throw new Error(errorBody?.message ?? "Nao foi possivel conversar com o FitAI agora.");
      }

      if (!response.body) {
        throw new Error("A resposta da IA veio vazia.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          break;
        }

        accumulated += decoder.decode(value, { stream: true });
        setMessages((currentMessages) =>
          currentMessages.map((message) =>
            message.id === assistantMessageId
              ? { ...message, content: accumulated }
              : message,
          ),
        );
      }

      accumulated += decoder.decode();

      setMessages((currentMessages) =>
        currentMessages.map((message) =>
          message.id === assistantMessageId
            ? {
                ...message,
                content: accumulated.trim() || "Nao consegui responder agora. Tente reformular sua pergunta.",
              }
            : message,
        ),
      );
    } catch (error) {
      const fallback = error instanceof Error ? error.message : "Nao foi possivel conversar com o FitAI agora.";

      setErrorMessage(fallback);
      setMessages((currentMessages) =>
        currentMessages.map((message) =>
          message.id === assistantMessageId ? { ...message, content: fallback } : message,
        ),
      );
    } finally {
      setIsStreaming(false);
    }
  }

  return (
    <section className="flex h-[calc(100vh-10rem)] flex-col overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950/65 shadow-2xl shadow-violet-950/20 backdrop-blur sm:h-[calc(100vh-12rem)]">
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-28 pt-4 sm:px-6 sm:pt-6">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-3 sm:gap-4">
          {messages.map((message) => {
            const isAssistant = message.role === "assistant";
            const isEmptyStreamingBubble = isAssistant && isStreaming && message.content.length === 0;

            return (
              <article
                className={cn(
                  "max-w-[88%] rounded-[1.75rem] px-4 py-3 text-sm leading-7 shadow-lg sm:max-w-[78%] sm:px-5 sm:py-4 sm:text-[15px]",
                  isAssistant
                    ? "self-start rounded-bl-md border border-white/10 bg-white/6 text-slate-100"
                    : "self-end rounded-br-md bg-gradient-to-r from-violet-500 via-fuchsia-500 to-indigo-500 text-white",
                )}
                key={message.id}
              >
                {isAssistant ? (
                  <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-violet-200/80">
                    <Sparkles className="size-3.5" />
                    FitAI
                  </div>
                ) : null}
                <p className={cn("whitespace-pre-wrap break-words", isEmptyStreamingBubble && "text-slate-400")}>{isEmptyStreamingBubble ? "digitando..." : message.content}</p>
              </article>
            );
          })}

          {isStreaming ? (
            <div className="self-start rounded-full border border-white/10 bg-white/6 px-3 py-2 text-xs text-slate-400">
              digitando...
            </div>
          ) : null}

          {errorMessage ? (
            <p className="px-1 text-xs text-rose-300">{errorMessage}</p>
          ) : null}

          <div ref={bottomRef} />
        </div>
      </div>

      <div className="border-t border-white/10 bg-slate-950/95 px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)] pt-3 sm:px-6 sm:pt-4">
        <form className="mx-auto flex w-full max-w-3xl items-end gap-3" onSubmit={handleSubmit}>
          <label className="sr-only" htmlFor="fitai-chat-input">
            Pergunte ao FitAI
          </label>
          <div className="relative flex-1">
            <textarea
              className="min-h-[56px] w-full resize-none rounded-[1.5rem] border border-white/10 bg-white/6 px-4 py-4 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-violet-400/70 focus:bg-white/8 sm:text-[15px]"
              disabled={isStreaming}
              id="fitai-chat-input"
              maxLength={1000}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Pergunte sobre treino, exercicios, descanso ou alimentacao basica"
              rows={1}
              value={input}
            />
          </div>
          <button
            className={cn(
              "inline-flex size-14 shrink-0 items-center justify-center rounded-[1.35rem] text-white shadow-[0_24px_80px_-28px_rgba(139,92,246,0.95)] transition",
              canSubmit
                ? "bg-gradient-to-r from-violet-500 via-fuchsia-500 to-indigo-500 hover:brightness-110"
                : "cursor-not-allowed bg-white/10 text-slate-500 shadow-none",
            )}
            disabled={!canSubmit}
            type="submit"
          >
            {isStreaming ? <LoaderCircle className="size-5 animate-spin" /> : <SendHorizonal className="size-5" />}
          </button>
        </form>
      </div>
    </section>
  );
}
