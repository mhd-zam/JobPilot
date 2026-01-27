import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, XCircle, PlusCircle, Check, Loader2 } from "lucide-react";
import { MatchAnalysis } from "@/services/resume.service";
import { useAuth } from "@/context/AuthContext";
import { userService } from "@/services/user.service";
import { useState } from "react";

interface MatchScoreProps {
    analysis: MatchAnalysis;
}

export function MatchScore({ analysis }: MatchScoreProps) {
    const { score, reason, missingSkills = [], matchingSkills = [] } = analysis;
    const { user, updateUser } = useAuth();
    const [addingSkill, setAddingSkill] = useState<string | null>(null);

    let colorClass = "bg-red-500";
    if (score >= 70) colorClass = "bg-green-500";
    else if (score >= 40) colorClass = "bg-yellow-500";

    const handleAddSkill = async (skill: string) => {
        if (!user) return;

        // Optimistic Update
        const currentTargetSkills = user.targetSkills || [];
        if (currentTargetSkills.includes(skill)) return;

        const newTargetSkills = [...currentTargetSkills, skill];
        updateUser({ targetSkills: newTargetSkills });

        setAddingSkill(skill);
        try {
            await userService.addTargetSkill(skill);
            // Success - state already updated
        } catch (error) {
            console.error("Failed to add skill", error);
            // Revert
            updateUser({ targetSkills: currentTargetSkills });
        } finally {
            setAddingSkill(null);
        }
    };


    return (
        <div className="space-y-4 p-4 border rounded-lg bg-card text-card-foreground">
            <div className="flex items-center justify-between">
                <h3 className="font-semibold text-lg">Match Score</h3>
                <span className={`text-xl font-bold ${score >= 70 ? 'text-green-500' : score >= 40 ? 'text-yellow-500' : 'text-red-500'}`}>
                    {score}%
                </span>
            </div>

            <Progress value={score} className="h-2" color={colorClass} />

            <p className="text-sm text-muted-foreground">{reason}</p>

            <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                    {matchingSkills.map(skill => (
                        <Badge key={skill} variant="secondary" className="bg-green-500/10 text-green-600 hover:bg-green-500/20 border-green-500/20">
                            <CheckCircle2 className="w-3 h-3 mr-1" /> {skill}
                        </Badge>
                    ))}
                    {missingSkills.map(skill => {
                        const isTarget = user?.targetSkills?.includes(skill);
                        return (
                            <Badge key={skill} variant="outline" className="text-muted-foreground border-dashed gap-1 pr-1 pl-3 py-1">
                                <span className="flex items-center"><XCircle className="w-3 h-3 mr-1.5" /> {skill}</span>
                                {!isTarget ? (
                                    <button
                                        onClick={() => handleAddSkill(skill)}
                                        disabled={addingSkill === skill}
                                        className="ml-1 bg-primary/10 hover:bg-primary/20 text-primary rounded-md px-2 py-0.5 text-xs font-medium transition-colors flex items-center gap-1h-6"
                                        title="Save to Skills to Upgrade"
                                    >
                                        {addingSkill === skill ? (
                                            <Loader2 className="w-3 h-3 animate-spin" />
                                        ) : (
                                            <div className="flex items-center gap-1">
                                                <PlusCircle className="w-3 h-3" />
                                                <span>Save</span>
                                            </div>
                                        )}
                                    </button>
                                ) : (
                                    <span className="ml-1 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 px-2 py-0.5 rounded-md text-xs font-medium flex items-center gap-1">
                                        <Check className="w-3 h-3" />
                                        Saved
                                    </span>
                                )}
                            </Badge>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
