import { TemplateType } from "./templates/ResumeTemplates";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

interface TemplateSelectorProps {
    selected: TemplateType;
    onSelect: (template: TemplateType) => void;
}

export function TemplateSelector({ selected, onSelect }: TemplateSelectorProps) {
    const templates: { id: TemplateType; name: string }[] = [
        { id: "classic", name: "Classic" },
        { id: "modern", name: "Modern" },
        { id: "minimalist", name: "Minimal" },
    ];

    return (
        <div className="flex items-center gap-2">
            {templates.map((t) => (
                <button
                    key={t.id}
                    onClick={() => onSelect(t.id)}
                    className={cn(
                        "flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs font-medium transition-all hover:bg-muted",
                        selected === t.id
                            ? "bg-primary/10 border-primary text-primary hover:bg-primary/15"
                            : "bg-background border-border text-muted-foreground hover:text-foreground"
                    )}
                >
                    {t.name}
                    {selected === t.id && <Check className="h-3 w-3" />}
                </button>
            ))}
        </div>
    );
}
