import type { ChatMessage } from "@/backend";
import { Bot, User } from "lucide-react";
import { motion } from "motion/react";

interface ChatMessageBubbleProps {
  message: ChatMessage;
  index: number;
}

export function ChatMessageBubble({ message, index }: ChatMessageBubbleProps) {
  const isUser = message.role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index === 0 ? 0 : 0.05 }}
      className={`flex items-start gap-3 ${isUser ? "flex-row-reverse" : ""}`}
      data-ocid={`coach.message.item.${index + 1}`}
    >
      {/* Avatar */}
      <div
        className={`flex size-8 shrink-0 items-center justify-center rounded-full ${
          isUser ? "bg-primary/10" : "bg-accent/10"
        }`}
      >
        {isUser ? (
          <User className="size-4 text-primary" />
        ) : (
          <Bot className="size-4 text-accent" />
        )}
      </div>

      {/* Bubble */}
      <div
        className={`chat-bubble max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[70%] ${
          isUser
            ? "chat-bubble-user rounded-tr-sm bg-primary text-primary-foreground"
            : "chat-bubble-ai rounded-tl-sm bg-muted text-foreground"
        }`}
      >
        {message.content}
      </div>
    </motion.div>
  );
}
