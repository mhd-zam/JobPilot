"use client";

import { useAuth } from "@/context/AuthContext";
import { Badge } from "@/components/ui/badge";
import { ResumeUpload } from "@/components/ResumeUpload";
import { Header } from "@/components/Header";
import { Separator } from "@/components/ui/separator";
import {
    Briefcase,
    Zap,
    Loader2,
    Mail,
    Award,
    FileText,
    CheckCircle2,
    XCircle,
    Sparkles
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function ProfilePage() {
    const { user, isLoading, updateUser } = useAuth();
    const router = useRouter();

    const handleRemoveSkill = async (skill: string) => {
        if (!user) return;
        const currentTarget = user.targetSkills || [];
        const newTarget = currentTarget.filter(s => s !== skill);
        // Optimistic update
        updateUser({ targetSkills: newTarget });

        try {
            const { userService } = await import("@/services/user.service");
            await userService.removeTargetSkill(skill);
        } catch (error) {
            console.error("Failed to remove skill", error);
            // Revert
            updateUser({ targetSkills: currentTarget });
        }
    };

    useEffect(() => {
        if (!isLoading && !user) {
            router.push("/login");
        }
    }, [isLoading, user, router]);

    if (isLoading) {
        return (
            <div className="flex h-screen items-center justify-center bg-background">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!user) return null;

    const initial = user.name?.charAt(0).toUpperCase() || user.email.charAt(0).toUpperCase();
    const hasResume = !!user.resumeText;
    const profileComplete = hasResume && user.preferredRoles && user.preferredRoles.length > 0;

    return (
        <div className="flex flex-col min-h-screen bg-background">
            <Header />

            <main className="flex-1 overflow-y-auto">
                {/* Hero Section */}
                <div className="relative overflow-hidden border-b border-border">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/10" />

                    <div className="relative max-w-5xl mx-auto px-5 py-10">
                        <div className="flex flex-col md:flex-row md:items-center gap-6">
                            {/* Avatar */}
                            <div className="h-24 w-24 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border border-border flex items-center justify-center shrink-0">
                                <span className="text-4xl font-bold text-primary font-mono">
                                    {initial}
                                </span>
                            </div>

                            {/* User Info */}
                            <div className="flex-1 min-w-0">
                                <h1 className="text-3xl font-bold tracking-tight mb-1">{user.name || "Anonymous"}</h1>
                                <p className="text-muted-foreground flex items-center gap-2">
                                    <Mail className="h-4 w-4" />
                                    {user.email}
                                </p>

                                {/* Quick Stats */}
                                <div className="flex items-center gap-4 mt-4">
                                    {user.experienceLevel && (
                                        <Badge variant="secondary" className="gap-1 px-3 py-1">
                                            <Award className="h-3 w-3" />
                                            {user.experienceLevel} Level
                                        </Badge>
                                    )}
                                    <Badge
                                        variant={hasResume ? "default" : "outline"}
                                        className={`gap-1 px-3 py-1 ${hasResume ? 'bg-green-600 hover:bg-green-700' : ''}`}
                                    >
                                        <FileText className="h-3 w-3" />
                                        {hasResume ? "Resume Active" : "No Resume"}
                                    </Badge>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="shrink-0 flex flex-col gap-2">
                                <ResumeUpload />
                                {hasResume && (
                                    <div className="w-full">
                                        <ResumeUpload initialStep="edit" triggerLabel="Edit Details" />
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="max-w-5xl mx-auto px-5 py-8 space-y-6">

                    {/* Profile Completion Banner */}
                    {!profileComplete && (
                        <div className="rounded-xl bg-gradient-to-r from-primary/10 to-primary/5 border border-border p-5">
                            <div className="flex items-start gap-4">
                                <div className="h-10 w-10 rounded-lg bg-primary/20 flex items-center justify-center shrink-0">
                                    <Sparkles className="h-5 w-5 text-primary" />
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-semibold text-foreground mb-1">Complete Your Profile</h3>
                                    <p className="text-sm text-muted-foreground">
                                        Upload your resume to unlock AI-powered job matching. We&apos;ll automatically extract your skills and preferred roles.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Two Column Layout */}
                    <div className="grid gap-6 lg:grid-cols-3">

                        {/* Left Column - Target Roles */}
                        <div className="lg:col-span-2 bg-card rounded-xl border border-border overflow-hidden">
                            <div className="px-6 py-4 border-b border-border bg-muted/50">
                                <div className="flex items-center gap-2 text-base font-semibold">
                                    <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                                        <Briefcase className="h-4 w-4 text-primary" />
                                    </div>
                                    Target Roles
                                </div>
                                <p className="text-muted-foreground text-sm mt-1">
                                    AI-extracted roles used to personalize your job feed
                                </p>
                            </div>
                            <div className="p-6">
                                {user.preferredRoles && user.preferredRoles.length > 0 ? (
                                    <div className="flex flex-wrap gap-3">
                                        {user.preferredRoles.map((role, i) => (
                                            <div
                                                key={i}
                                                className="px-4 py-2 rounded-lg bg-primary/5 border border-primary/20 text-sm font-medium text-foreground hover:bg-primary/10 transition-colors cursor-default"
                                            >
                                                {role}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-3 text-muted-foreground">
                                        <XCircle className="h-5 w-5" />
                                        <span className="text-sm">No roles extracted yet. Upload a resume to get started.</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Right Column - Profile Status */}
                        <div className="bg-card rounded-xl border border-border overflow-hidden">
                            <div className="px-6 py-4 border-b border-border bg-muted/50">
                                <div className="text-base font-semibold">Profile Status</div>
                            </div>
                            <div className="p-6 space-y-5">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <FileText className="h-4 w-4 text-muted-foreground" />
                                        <span className="text-sm">Resume</span>
                                    </div>
                                    {hasResume ? (
                                        <div className="flex items-center gap-1 text-green-500 text-sm font-medium">
                                            <CheckCircle2 className="h-4 w-4" />
                                            Uploaded
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-1 text-muted-foreground text-sm">
                                            <XCircle className="h-4 w-4" />
                                            Missing
                                        </div>
                                    )}
                                </div>

                                <Separator className="bg-border" />

                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Briefcase className="h-4 w-4 text-muted-foreground" />
                                        <span className="text-sm">Target Roles</span>
                                    </div>
                                    <span className="text-sm font-medium text-primary">
                                        {user.preferredRoles?.length || 0}
                                    </span>
                                </div>

                                <Separator className="bg-border" />

                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Zap className="h-4 w-4 text-muted-foreground" />
                                        <span className="text-sm">Skills</span>
                                    </div>
                                    <span className="text-sm font-medium text-primary">
                                        {user.skills?.length || 0}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Skills to Upgrade Section */}
                    <div className="bg-card rounded-xl border border-border overflow-hidden">
                        <div className="px-6 py-4 border-b border-border bg-orange-500/5">
                            <div className="flex items-center gap-2 text-base font-semibold text-orange-700 dark:text-orange-400">
                                <div className="h-8 w-8 rounded-lg bg-orange-100 dark:bg-orange-900/20 flex items-center justify-center">
                                    <Sparkles className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                                </div>
                                Skills to Upgrade
                            </div>
                            <p className="text-muted-foreground text-sm mt-1">
                                    Skills you&apos;ve marked to learn from job market gaps
                            </p>
                        </div>
                        <div className="p-6">
                            {user.targetSkills && user.targetSkills.length > 0 ? (
                                <div className="flex flex-wrap gap-2">
                                    {user.targetSkills.map((skill, i) => (
                                        <Badge
                                            key={i}
                                            variant="outline"
                                            className="pl-3 pr-1 py-1.5 rounded-full text-sm font-normal border-orange-200 bg-orange-50 text-orange-800 dark:bg-orange-950/30 dark:border-orange-900 dark:text-orange-300 gap-2 hover:bg-orange-100 dark:hover:bg-orange-900/50 transition-colors"
                                        >
                                            {skill}
                                            <button
                                                onClick={() => handleRemoveSkill(skill)}
                                                className="h-5 w-5 rounded-full flex items-center justify-center hover:bg-orange-200 dark:hover:bg-orange-800 transition-colors"
                                            >
                                                <XCircle className="h-3 w-3" />
                                            </button>
                                        </Badge>
                                    ))}
                                </div>
                            ) : (
                                <div className="flex items-center gap-3 text-muted-foreground">
                                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                                    <span className="text-sm">You haven&apos;t marked any skills to upgrade yet. Keep it up!</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Skills Section */}
                    <div className="bg-card rounded-xl border border-border overflow-hidden">
                        <div className="px-6 py-4 border-b border-border bg-muted/50">
                            <div className="flex items-center gap-2 text-base font-semibold">
                                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                                    <Zap className="h-4 w-4 text-primary" />
                                </div>
                                Skills
                            </div>
                            <p className="text-muted-foreground text-sm mt-1">
                                Technical and soft skills extracted from your resume
                            </p>
                        </div>
                        <div className="p-6">
                            {user.skills && user.skills.length > 0 ? (
                                <div className="flex flex-wrap gap-2">
                                    {user.skills.map((skill, i) => (
                                        <Badge
                                            key={i}
                                            variant="outline"
                                            className="px-3 py-1.5 rounded-full text-sm font-normal hover:bg-muted transition-colors"
                                        >
                                            {skill}
                                        </Badge>
                                    ))}
                                </div>
                            ) : (
                                <div className="flex items-center gap-3 text-muted-foreground">
                                    <XCircle className="h-5 w-5" />
                                    <span className="text-sm">No skills found. Upload a resume to extract your skills.</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Bottom Spacing */}
                    <div className="h-8" />
                </div >
            </main >
        </div >
    );
}
