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
                        "flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all",
                        selected === t.id
                            ? "bg-primary text-primary-foreground shadow-sm"
                            : "bg-background border border-border text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                >
                    {t.name}
                    {selected === t.id && <Check className="h-3 w-3" />}
                </button>
            ))}
        </div>
    );
}
