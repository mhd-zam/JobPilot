"use client";

import { useAuth } from "@/context/AuthContext";
import { ResumeUpload } from "@/components/ResumeUpload";
import { useEffect, useState } from "react";

export function OnboardingCheck() {
    const { user, loading } = useAuth();
    const [showOnboarding, setShowOnboarding] = useState(false);

    useEffect(() => {
        if (!loading && user) {
            // Show if user is logged in but hasn't uploaded a resume yet
            // Assuming empty resumeText means they haven't uploaded
            if (!user.resumeText) {
                setShowOnboarding(true);
            } else {
                setShowOnboarding(false);
            }
        }
    }, [user, loading]);

    if (!showOnboarding) return null;

    return <ResumeUpload forceOpen={true} onComplete={() => setShowOnboarding(false)} />;
}
