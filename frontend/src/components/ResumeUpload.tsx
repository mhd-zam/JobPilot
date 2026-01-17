import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { resumeService } from "@/services/resume.service";
import { useAuth } from "@/context/AuthContext";
import { FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";

export function ResumeUpload() {
    const [resumeText, setResumeText] = useState("");
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const { user, updateUser } = useAuth();

    // Load existing resume text if available (optional, requires extending AuthContext user type)

    const handleSave = async () => {
        if (!resumeText.trim()) return;
        setLoading(true);
        try {
            const data = await resumeService.updateResume(resumeText);
            // Update local user state immediately
            if (data.user) {
                updateUser(data.user);
            }
            toast.success("Resume Updated", { description: "Profile extracted successfully." });
            // Don't close immediately in case they want to see the extracted data
            // setIsOpen(false); 
        } catch (error) {
            toast.error("Error", { description: "Failed to save resume." });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                    <FileText className="w-4 h-4" />
                    {user?.resumeText ? "Update Resume" : "Upload Resume"}
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] max-h-[85vh] overflow-hidden flex flex-col">
                <DialogHeader>
                    <DialogTitle>Update Your Profile</DialogTitle>
                    <DialogDescription>
                        Upload your resume (PDF/DOCX) or paste text to auto-generate your profile.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex flex-col gap-6 py-4 overflow-y-auto">
                    {/* File Upload Section */}
                    <div className="grid gap-2">
                        <label className="text-sm font-medium">Upload File (Recommended)</label>
                        <input
                            type="file"
                            accept=".pdf,.docx,.doc"
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium"
                            onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;

                                setLoading(true);
                                const formData = new FormData();
                                formData.append('resume', file);

                                try {
                                    const data = await resumeService.updateResume(formData);
                                    if (data.user) {
                                        updateUser(data.user);
                                    }
                                    toast.success("Profile Updated", { description: "Extracted skills and preferences from resume." });
                                    // setIsOpen(false); // Keep open to show results
                                } catch (err) {
                                    toast.error("Upload Failed", { description: "Could not parse file." });
                                } finally {
                                    setLoading(false);
                                }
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

                    {/* Profile Preview Section */}
                    {(user?.skills?.length || user?.preferredRoles?.length) ? (
                        <div className="bg-muted/50 p-4 rounded-lg space-y-3">
                            <h4 className="text-sm font-semibold flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-green-500" />
                                Extracted Profile
                            </h4>

                            {user.experienceLevel && (
                                <div className="text-sm">
                                    <span className="text-muted-foreground">Experience: </span>
                                    <span className="font-medium capitalize">{user.experienceLevel}</span>
                                </div>
                            )}

                            {user.preferredRoles && user.preferredRoles.length > 0 && (
                                <div className="space-y-1">
                                    <span className="text-xs text-muted-foreground uppercase font-bold">Roles</span>
                                    <div className="flex flex-wrap gap-1">
                                        {user.preferredRoles.map((role, i) => (
                                            <span key={i} className="px-2 py-0.5 bg-primary/10 text-primary text-xs rounded-sm">
                                                {role}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {user.skills && user.skills.length > 0 && (
                                <div className="space-y-1">
                                    <span className="text-xs text-muted-foreground uppercase font-bold">Skills</span>
                                    <div className="flex flex-wrap gap-1">
                                        {user.skills.slice(0, 10).map((skill, i) => (
                                            <span key={i} className="px-2 py-0.5 bg-secondary text-secondary-foreground text-xs rounded-sm">
                                                {skill}
                                            </span>
                                        ))}
                                        {user.skills.length > 10 && (
                                            <span className="text-xs text-muted-foreground self-center">+{user.skills.length - 10} more</span>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : null}

                </div>

                <DialogFooter className="gap-2 sm:gap-0">
                    <Button variant="ghost" onClick={() => setIsOpen(false)}>Close</Button>
                    <Button onClick={handleSave} disabled={loading || !resumeText.trim()}>
                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Text & Extract
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
