import { Variant_user_assistant, createActor } from "@/backend";
import type { ChatMessage } from "@/backend";
import { ChatMessageBubble } from "@/components/ChatMessage";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { SuggestedPrompts } from "@/components/SuggestedPrompts";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import type { Principal } from "@icp-sdk/core/principal";
import { createFileRoute } from "@tanstack/react-router";
import { Bot, Loader2, Send, Sparkles, Trash2, User } from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

export const Route = createFileRoute("/coach")({
  component: CoachPage,
});

const CAFFEINE_HOST =
  (import.meta.env.VITE_CAFFEINE_HOST as string) || "http://localhost:4943";

function createChatActor() {
  const noopUpload = async () => new Uint8Array();
  const noopDownload = async () =>
    ({ directURL: "" }) as unknown as import("@/backend").ExternalBlob;
  return createActor(
    (import.meta.env.VITE_BACKEND_CANISTER_ID as string) ||
      "rrkah-fqaaa-aaaaa-aaaaq-cai",
    noopUpload,
    noopDownload,
    {
      agentOptions: {
        host: CAFFEINE_HOST,
      },
    },
  );
}

function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-start gap-3"
      data-ocid="coach.typing_indicator"
    >
      <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent/10">
        <Bot className="size-4 text-accent" />
      </div>
      <div className="chat-bubble-ai rounded-2xl rounded-tl-sm px-4 py-3">
        <div className="typing-indicator">
          <span />
          <span />
          <span />
        </div>
      </div>
    </motion.div>
  );
}

function CoachPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingHistory, setIsFetchingHistory] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll on message count / loading changes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isLoading]);

  // Fetch chat history on load
  useEffect(() => {
    let cancelled = false;
    async function fetchHistory() {
      try {
        const actor = createChatActor();
        const history = await actor.getChatHistory();
        if (!cancelled) {
          setMessages(history);
        }
      } catch {
        // If backend fails, start with empty chat
      } finally {
        if (!cancelled) setIsFetchingHistory(false);
      }
    }
    fetchHistory();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSend = useCallback(
    async (content: string) => {
      if (!content.trim() || isLoading) return;

      const trimmed = content.trim();
      setInput("");
      setIsLoading(true);

      // Optimistically add user message
      const optimisticUserMsg: ChatMessage = {
        id: BigInt(Date.now()),
        content: trimmed,
        userId: { toText: () => user?.id || "" } as unknown as Principal,
        role: Variant_user_assistant.user,
        timestamp: BigInt(Date.now() * 1000000),
      };
      setMessages((prev) => [...prev, optimisticUserMsg]);

      try {
        const actor = createChatActor();
        const response = await actor.sendChatMessage(trimmed);
        setMessages((prev) => [...prev, response]);
      } catch {
        // Add error message
        const errorMsg: ChatMessage = {
          id: BigInt(Date.now() + 1),
          content:
            "I'm having trouble connecting right now. Please try again in a moment.",
          userId: { toText: () => "assistant" } as unknown as Principal,
          role: Variant_user_assistant.assistant,
          timestamp: BigInt(Date.now() * 1000000),
        };
        setMessages((prev) => [...prev, errorMsg]);
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading, user?.id],
  );

  const handleClear = useCallback(async () => {
    try {
      const actor = createChatActor();
      await actor.clearChatHistory();
      setMessages([]);
    } catch {
      // Silently fail — user can retry
    }
  }, []);

  const handleSuggestedPrompt = useCallback(
    (prompt: string) => {
      handleSend(prompt);
    },
    [handleSend],
  );

  const displayName = user?.profile?.fullName || user?.username || "Yogi";

  return (
    <ProtectedRoute>
      <div className="flex h-[calc(100vh-4rem)] flex-col bg-background">
        {/* Header */}
        <div className="border-b bg-card px-4 py-3">
          <div className="container mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-full bg-accent/10">
                <Sparkles className="size-5 text-accent" />
              </div>
              <div>
                <h1 className="font-display text-lg font-semibold text-foreground">
                  AI Yoga Coach
                </h1>
                <p className="text-xs text-muted-foreground">
                  Personalized guidance for {displayName}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClear}
              className="gap-1 text-muted-foreground hover:text-destructive"
              data-ocid="coach.clear_button"
            >
              <Trash2 className="size-4" />
              Clear
            </Button>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          <div className="container mx-auto max-w-3xl space-y-6">
            {isFetchingHistory ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="size-6 animate-spin text-muted-foreground" />
              </div>
            ) : messages.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="py-12 text-center"
                data-ocid="coach.empty_state"
              >
                <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-accent/10">
                  <Bot className="size-8 text-accent" />
                </div>
                <h2 className="font-display text-xl font-semibold text-foreground">
                  Welcome to Your AI Yoga Coach
                </h2>
                <p className="mx-auto mt-2 max-w-md text-muted-foreground">
                  Ask me anything about yoga — from pose guidance and routine
                  suggestions to progress recommendations based on your profile.
                </p>
                <div className="mt-6 flex items-center justify-center gap-6 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <User className="size-4" />
                    Personalized
                  </span>
                  <span className="flex items-center gap-1">
                    <Sparkles className="size-4" />
                    AI-Powered
                  </span>
                </div>
              </motion.div>
            ) : (
              messages.map((msg, index) => (
                <ChatMessageBubble
                  key={`${msg.id.toString()}-${index}`}
                  message={msg}
                  index={index}
                />
              ))
            )}
            {isLoading && <TypingIndicator />}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="border-t bg-card px-4 py-4">
          <div className="container mx-auto max-w-3xl space-y-3">
            <SuggestedPrompts onSelect={handleSuggestedPrompt} />
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend(input);
              }}
              className="flex items-center gap-2"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask your AI Yoga Coach..."
                className="flex-1 rounded-xl border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                disabled={isLoading}
                data-ocid="coach.input"
              />
              <Button
                type="submit"
                size="icon"
                disabled={isLoading || !input.trim()}
                className="size-11 shrink-0 rounded-xl"
                data-ocid="coach.send_button"
              >
                {isLoading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Send className="size-4" />
                )}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
