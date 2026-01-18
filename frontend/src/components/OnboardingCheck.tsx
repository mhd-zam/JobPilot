"use client";

import { useAuth } from "@/context/AuthContext";
import { ResumeUpload } from "@/components/ResumeUpload";
import { useEffect, useState } from "react";

export function OnboardingCheck() {
    const { user, isLoading } = useAuth();
    const [showOnboarding, setShowOnboarding] = useState(false);

    useEffect(() => {
        if (!isLoading && user) {
            // Show if user is logged in but hasn't uploaded a resume yet
            // Only auto-open, never auto-close (wait for onComplete)
            if (!user.resumeText) {
                setShowOnboarding(true);
            }
        }
    }, [user, isLoading]);

    if (!showOnboarding) return null;

    return <ResumeUpload forceOpen={true} onComplete={() => setShowOnboarding(false)} />;
}
