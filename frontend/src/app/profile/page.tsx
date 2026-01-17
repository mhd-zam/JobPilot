"use client";

import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ResumeUpload } from "@/components/ResumeUpload";
import { Header } from "@/components/Header";
import { Briefcase, Zap, Loader2, User as UserIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function ProfilePage() {
    const { user, isLoading } = useAuth();
    const router = useRouter();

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

    return (
        <div className="flex flex-col min-h-screen bg-background">
            <Header />

            <main className="flex-1 overflow-y-auto">
                <div className="max-w-5xl mx-auto px-5 py-8 space-y-6">
                    {/* Page Header */}
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight">Your Profile</h1>
                            <p className="text-muted-foreground mt-1">
                                Manage your professional details and resume preferences.
                            </p>
                        </div>
                        <ResumeUpload />
                    </div>

                    {/* Content Grid */}
                    <div className="grid gap-5 md:grid-cols-3">
                        {/* Personal Information */}
                        <Card className="md:col-span-2 bg-card border-border/50 rounded-xl">
                            <CardHeader className="pb-4">
                                <CardTitle className="flex items-center gap-2 text-base font-semibold">
                                    <UserIcon className="h-4 w-4 text-primary" />
                                    Personal Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-1">
                                        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Name</label>
                                        <p className="font-medium">{user.name}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Email</label>
                                        <p className="font-medium">{user.email}</p>
                                    </div>
                                </div>

                                {user.experienceLevel && (
                                    <div className="space-y-1 pt-2 border-t border-border/50">
                                        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Experience Level</label>
                                        <p className="font-medium capitalize">{user.experienceLevel}</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Profile Status */}
                        <Card className="bg-card border-border/50 rounded-xl">
                            <CardHeader className="pb-4">
                                <CardTitle className="text-base font-semibold">
                                    Profile Status
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm">Resume Uploaded</span>
                                        <Badge variant={user.resumeText ? "default" : "destructive"}>
                                            {user.resumeText ? "Yes" : "No"}
                                        </Badge>
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Upload a resume to auto-fill your skills and preferred roles.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Target Roles */}
                        <Card className="md:col-span-3 bg-card border-border/50 rounded-xl">
                            <CardHeader className="pb-4">
                                <CardTitle className="flex items-center gap-2 text-base font-semibold">
                                    <Briefcase className="h-4 w-4 text-primary" />
                                    Target Roles
                                </CardTitle>
                                <CardDescription>
                                    AI-extracted roles used to personalize your job feed.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {user.preferredRoles && user.preferredRoles.length > 0 ? (
                                    <div className="flex flex-wrap gap-2">
                                        {user.preferredRoles.map((role, i) => (
                                            <Badge key={i} variant="secondary" className="px-3 py-1 text-sm">
                                                {role}
                                            </Badge>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-sm text-muted-foreground italic">
                                        No roles extracted yet. Upload a resume to get started.
                                    </p>
                                )}
                            </CardContent>
                        </Card>

                        {/* Skills */}
                        <Card className="md:col-span-3 bg-card border-border/50 rounded-xl">
                            <CardHeader className="pb-4">
                                <CardTitle className="flex items-center gap-2 text-base font-semibold">
                                    <Zap className="h-4 w-4 text-primary" />
                                    Skills
                                </CardTitle>
                                <CardDescription>
                                    Technical and soft skills extracted from your resume.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {user.skills && user.skills.length > 0 ? (
                                    <div className="flex flex-wrap gap-2">
                                        {user.skills.map((skill, i) => (
                                            <Badge key={i} variant="outline" className="px-3 py-1">
                                                {skill}
                                            </Badge>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-sm text-muted-foreground italic">
                                        No skills found.
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </main>
        </div>
    );
}
