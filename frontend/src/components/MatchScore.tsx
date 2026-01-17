import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, XCircle, AlertTriangle } from "lucide-react";
import { MatchAnalysis } from "@/services/resume.service";

interface MatchScoreProps {
    analysis: MatchAnalysis;
}

export function MatchScore({ analysis }: MatchScoreProps) {
    const { score, reason, missingSkills = [], matchingSkills = [] } = analysis;

    let colorClass = "bg-red-500";
    if (score >= 70) colorClass = "bg-green-500";
    else if (score >= 40) colorClass = "bg-yellow-500";

    return (
        <div className="space-y-4 p-4 border rounded-lg bg-card text-card-foreground shadow-sm">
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
                    {missingSkills.map(skill => (
                        <Badge key={skill} variant="outline" className="text-muted-foreground border-dashed">
                            <XCircle className="w-3 h-3 mr-1" /> {skill}
                        </Badge>
                    ))}
                </div>
            </div>
        </div>
    );
}
