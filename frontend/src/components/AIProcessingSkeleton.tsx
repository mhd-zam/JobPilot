"use client";

import { useEffect, useState } from "react";
import { Sparkles, Brain, Search, Fingerprint, Scan, Code2 } from "lucide-react";

export function AIProcessingSkeleton() {
    const [step, setStep] = useState(0);

    // Simulate the AI analysis pipeline steps
    const steps = [
        { text: "Scanning Job Description", icon: Scan },
        { text: "Extracting Key Requirements", icon: Search },
        { text: "Parsing Technical Skills", icon: Code2 },
        { text: "Analyzing Experience Level", icon: Fingerprint },
        { text: "Computing Match Score", icon: Brain },
    ];

    useEffect(() => {
        const length = steps.length;
        const interval = setInterval(() => {
            setStep((s) => (s + 1) % length);
        }, 1200);
        return () => clearInterval(interval);
    }, [steps.length]);

    const CurrentIcon = steps[step].icon;

    return (
        <div className="relative overflow-hidden rounded-xl border border-primary/20 bg-card p-6 min-h-[160px] flex flex-col justify-between group">

            {/* Background Neural Grid Animation */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
                style={{
                    backgroundImage: 'radial-gradient(circle at 2px 2px, currentColor 1px, transparent 0)',
                    backgroundSize: '24px 24px'
                }}
            />

            {/* Glowing Mesh Effect */}
            <div className="absolute -inset-[100%] animate-[spin_8s_linear_infinite] opacity-20 pointer-events-none">
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-primary/20 to-transparent blur-3xl" />
            </div>

            <div className="relative z-10 flex items-start justify-between">
                <div className="flex items-center gap-3">
                    {/* Pulsing AI Brain Core */}
                    <div className="relative flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/25">
                        <Sparkles className="h-5 w-5 text-primary animate-pulse" />
                        <div className="absolute inset-0 rounded-lg ring-1 ring-primary/40 animate-ping opacity-20" />
                    </div>

                    <div className="flex flex-col">
                        <span className="text-sm font-semibold text-foreground flex items-center gap-2">
                            AI Analysis in Progress
                            <span className="flex gap-0.5">
                                <span className="h-1 w-1 rounded-full bg-primary animate-[bounce_1s_infinite_0ms]" />
                                <span className="h-1 w-1 rounded-full bg-primary animate-[bounce_1s_infinite_200ms]" />
                                <span className="h-1 w-1 rounded-full bg-primary animate-[bounce_1s_infinite_400ms]" />
                            </span>
                        </span>
                        <span className="text-xs text-muted-foreground font-mono mt-0.5">
                            Processing query...
                        </span>
                    </div>
                </div>

                <div className="h-6 px-3 rounded-full bg-primary/5 border border-primary/10 flex items-center justify-center">
                    <span className="text-[10px] font-medium text-primary/80 animate-pulse">Running Model v2.5</span>
                </div>
            </div>

            {/* Dynamic Step Visualization */}
            <div className="relative z-10 mt-6 space-y-3">
                <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                    <span className="font-medium text-foreground transition-all duration-300 flex items-center gap-2">
                        <CurrentIcon className="h-3.5 w-3.5 text-primary" />
                        {steps[step].text}
                    </span>
                    {/* Replaced percentage with spinner for indeterminate state */}
                    <span className="h-3 w-3 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
                </div>

                {/* Indeterminate Progress Bar (Scanning Effect) */}
                <div className="h-1.5 w-full bg-secondary/50 rounded-full overflow-hidden relative">
                    <div className="absolute inset-0 bg-primary/20 w-full" />
                    <div
                        className="absolute top-0 bottom-0 bg-primary w-1/3 rounded-full animate-[indeterminate_1.5s_infinite_linear]"
                    />
                </div>

                {/* Data Stream Simulation */}
                <div className="flex gap-1 overflow-hidden h-4 opacity-40">
                    {Array.from({ length: 12 }).map((_, i) => (
                        <div
                            key={i}
                            className="h-full w-8 bg-primary/20 rounded-[1px] animate-pulse"
                            style={{ animationDelay: `${i * 50}ms` }}
                        />
                    ))}
                </div>
            </div>

            <style jsx>{`
                @keyframes indeterminate {
                    0% { left: -35%; width: 35%; }
                    50% { left: 100%; width: 35%; }
                    100% { left: -35%; width: 35%; }
                }
            `}</style>
        </div>
    );
}
