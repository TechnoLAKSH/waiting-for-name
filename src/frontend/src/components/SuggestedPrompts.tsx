import { Button } from "@/components/ui/button";
import { BookOpen, Compass, Heart, Sunrise } from "lucide-react";

interface SuggestedPromptsProps {
  onSelect: (prompt: string) => void;
}

const PROMPTS = [
  {
    label: "Morning routine",
    prompt: "Suggest a morning yoga routine for me",
    icon: Sunrise,
  },
  {
    label: "Back pain help",
    prompt: "I have back pain. Which yoga poses would help?",
    icon: Heart,
  },
  {
    label: "Next lesson",
    prompt: "What should be my next lesson?",
    icon: BookOpen,
  },
  {
    label: "Course suggestion",
    prompt: "Suggest a yoga course for me based on my profile",
    icon: Compass,
  },
];

export function SuggestedPrompts({ onSelect }: SuggestedPromptsProps) {
  return (
    <div className="flex flex-wrap gap-2" data-ocid="coach.suggested_prompts">
      {PROMPTS.map((p, index) => (
        <Button
          key={p.label}
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onSelect(p.prompt)}
          className="gap-1.5 rounded-full text-xs"
          data-ocid={`coach.prompt_button.${index + 1}`}
        >
          <p.icon className="size-3.5" />
          {p.label}
        </Button>
      ))}
    </div>
  );
}
