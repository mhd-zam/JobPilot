import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { resumeService } from "@/services/resume.service";
import { userService } from "@/services/user.service";
import { useAuth } from "@/context/AuthContext";
import { FileText, Loader2, Edit2, Check } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

interface ResumeUploadProps {
    forceOpen?: boolean;
    onComplete?: () => void;
    initialStep?: 'upload' | 'edit';
    triggerLabel?: string;
}

export function ResumeUpload({ forceOpen = false, onComplete, initialStep = 'upload', triggerLabel }: ResumeUploadProps) {
    const [resumeText, setResumeText] = useState("");
    const [isOpen, setIsOpen] = useState(forceOpen);
    const [loading, setLoading] = useState(false);
    const { user, updateUser, refetchUser } = useAuth();
    const [step, setStep] = useState<'upload' | 'edit'>(initialStep);

    // Edit Form State
    const [editData, setEditData] = useState({
        experienceLevel: "",
        skills: [] as string[],
        preferredRoles: [] as string[],
        preferredLocations: [] as string[],
        newSkill: "",
        newRole: "",
        newLocation: ""
    });

    useEffect(() => {
        setIsOpen(forceOpen);
    }, [forceOpen]);

    useEffect(() => {
        setEditData({
            experienceLevel: user?.experienceLevel || "",
            skills: user?.skills || [],
            preferredRoles: user?.preferredRoles || [],
            preferredLocations: user?.preferredLocations || [],
            newSkill: "",
            newRole: "",
            newLocation: ""
        });
    }, [user, step]);


    // ... (keep state)

    const handleUpload = async (text?: string, file?: File) => {
        setLoading(true);
        try {
            let data;
            if (file) {
                const formData = new FormData();
                formData.append('resume', file);
                data = await resumeService.updateResume(formData);
            } else if (text) {
                data = await resumeService.updateResume(text);
            } else {
                return;
            }

            if (data?.user) {
                await refetchUser();
                toast.success("Resume Analyzed", { description: "Review and edit your details." });
                setStep('edit');
            }
        } catch (error) {
            console.error("Resume upload failed:", error);
            toast.error("Upload Failed", { description: "Could not process your resume." });
        } finally {
            setLoading(false);
        }
    };

    const handleSaveProfile = async () => {
        setLoading(true);
        try {
            const data = await userService.updateProfile({
                experienceLevel: editData.experienceLevel,
                skills: editData.skills,
                preferredRoles: editData.preferredRoles,
                preferredLocations: editData.preferredLocations
            });

            if (data.user) {
                await refetchUser();
                toast.success("Profile Updated", { description: "Your profile is ready!" });
                setIsOpen(false);
                if (onComplete) onComplete();
                setTimeout(() => setStep('upload'), 500);
            }
        } catch (error) {
            console.error(error);
            toast.error("Update Failed", { description: "Could not save profile details." });
        } finally {
            setLoading(false);
        }
    };






    const addItem = (field: 'skills' | 'preferredRoles' | 'preferredLocations', value: string, inputField: 'newSkill' | 'newRole' | 'newLocation') => {
        if (!value.trim()) return;
        setEditData(prev => ({
            ...prev,
            [field]: [...prev[field], value.trim()],
            [inputField]: ""
        }));
    };

    const removeItem = (field: 'skills' | 'preferredRoles' | 'preferredLocations', index: number) => {
        setEditData(prev => ({
            ...prev,
            [field]: prev[field].filter((_, i) => i !== index)
        }));
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => {
            if (!forceOpen) setIsOpen(open);
            // If closing and was in edit mode, reset to upload for next time? 
            // Maybe user wants to come back to edit. Let's keep state if possible or reset if completed.
        }}>
            {!forceOpen && (
                <DialogTrigger asChild>
                    <Button variant="outline" size="sm" className="gap-2">
                        <FileText className="w-4 h-4" />
                        {triggerLabel || (user?.resumeText ? "Update Resume" : "Upload Resume")}
                    </Button>
                </DialogTrigger>
            )}
            <DialogContent className="sm:max-w-[600px] max-h-[85vh] overflow-hidden flex flex-col">
                <DialogHeader>
                    <DialogTitle>{step === 'upload' ? "Upload Your Resume" : "Review & Edit Profile"}</DialogTitle>
                    <DialogDescription>
                        {step === 'upload'
                            ? "Upload your resume (PDF/DOCX) or paste text to auto-generate your profile."
                            : "We extracted these details. Edit them to improve job matching."}
                    </DialogDescription>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto py-4 px-1">
                    {step === 'upload' ? (
                        <div className="flex flex-col gap-6">
                            {/* File Upload Section */}
                            <div className="grid gap-2">
                                <label className="text-sm font-medium">Upload File (Recommended)</label>
                                <input
                                    type="file"
                                    accept=".pdf,.docx,.doc"
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) handleUpload(undefined, file);
                                    }}
                                />
                            </div>

                            <div className="relative">
                                <div className="absolute inset-0 flex items-center">
                                    <span className="w-full border-t" />
                                </div>
                                <div className="relative flex justify-center text-xs uppercase">
                                    <span className="bg-background px-2 text-muted-foreground">Or paste text</span>
                                </div>
                            </div>

                            <Textarea
                                placeholder="Paste resume text manually..."
                                className="min-h-[150px] resize-y"
                                value={resumeText}
                                onChange={(e) => setResumeText(e.target.value)}
                            />
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {/* Experience Level */}
                            <div className="space-y-2">
                                <Label>Experience Level</Label>
                                <Input
                                    value={editData.experienceLevel}
                                    onChange={(e) => setEditData(prev => ({ ...prev, experienceLevel: e.target.value }))}
                                    placeholder="e.g. Senior, Mid-Level"
                                />
                            </div>

                            {/* Skills */}
                            <div className="space-y-2">
                                <Label>Skills</Label>
                                <div className="flex flex-wrap gap-2 mb-2">
                                    {editData.skills.map((skill, i) => (
                                        <Badge key={i} variant="secondary" className="gap-1 pr-1">
                                            {skill}
                                            <span className="cursor-pointer hover:text-destructive" onClick={() => removeItem('skills', i)}>×</span>
                                        </Badge>
                                    ))}
                                </div>
                                <div className="flex gap-2">
                                    <Input
                                        value={editData.newSkill}
                                        onChange={(e) => setEditData(prev => ({ ...prev, newSkill: e.target.value }))}
                                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addItem('skills', editData.newSkill, 'newSkill'))}
                                        placeholder="Add a skill..."
                                    />
                                    <Button type="button" size="sm" onClick={() => addItem('skills', editData.newSkill, 'newSkill')}>Add</Button>
                                </div>
                            </div>

                            {/* Roles */}
                            <div className="space-y-2">
                                <Label>Preferred Roles</Label>
                                <div className="flex flex-wrap gap-2 mb-2">
                                    {editData.preferredRoles.map((role, i) => (
                                        <Badge key={i} variant="outline" className="gap-1 pr-1 bg-primary/5">
                                            {role}
                                            <span className="cursor-pointer hover:text-destructive" onClick={() => removeItem('preferredRoles', i)}>×</span>
                                        </Badge>
                                    ))}
                                </div>
                                <div className="flex gap-2">
                                    <Input
                                        value={editData.newRole}
                                        onChange={(e) => setEditData(prev => ({ ...prev, newRole: e.target.value }))}
                                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addItem('preferredRoles', editData.newRole, 'newRole'))}
                                        placeholder="Add a role..."
                                    />
                                    <Button type="button" size="sm" onClick={() => addItem('preferredRoles', editData.newRole, 'newRole')}>Add</Button>
                                </div>
                            </div>

                            {/* Locations */}
                            <div className="space-y-2">
                                <Label>Preferred Locations</Label>
                                <div className="flex flex-wrap gap-2 mb-2">
                                    {editData.preferredLocations.map((loc, i) => (
                                        <Badge key={i} variant="outline" className="gap-1 pr-1">
                                            {loc}
                                            <span className="cursor-pointer hover:text-destructive" onClick={() => removeItem('preferredLocations', i)}>×</span>
                                        </Badge>
                                    ))}
                                </div>
                                <div className="flex gap-2">
                                    <Input
                                        value={editData.newLocation}
                                        onChange={(e) => setEditData(prev => ({ ...prev, newLocation: e.target.value }))}
                                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addItem('preferredLocations', editData.newLocation, 'newLocation'))}
                                        placeholder="Add a location..."
                                    />
                                    <Button type="button" size="sm" onClick={() => addItem('preferredLocations', editData.newLocation, 'newLocation')}>Add</Button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <DialogFooter className="gap-2 sm:gap-0 mt-2">
                    {step === 'upload' ? (
                        <>
                            {!forceOpen && <Button variant="ghost" onClick={() => setIsOpen(false)}>Close</Button>}
                            <Button onClick={() => handleUpload(resumeText)} disabled={loading || !resumeText.trim()}>
                                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Analyze Resume
                            </Button>
                        </>
                    ) : (
                        <Button onClick={handleSaveProfile} disabled={loading} className="w-full sm:w-auto">
                            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            <Check className="mr-2 h-4 w-4" />
                            Save Profile
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
