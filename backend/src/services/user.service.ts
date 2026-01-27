import { UserRepository } from "../repositories/user.repository.js";
import { AppError } from "../middleware/error.middleware.js";

export class UserService {
    private static userRepository = new UserRepository();

    static async addTargetSkill(userId: string, skill: string) {
        const user = await this.userRepository.findById(userId);
        if (!user) throw new AppError("User not found", 404);

        // Avoid duplicates
        // @ts-ignore - targetSkills might not be in the type definition yet if generation failed
        const currentSkills = (user.targetSkills || []) as string[];
        if (currentSkills.includes(skill)) {
            return user; // Already exists, return current state
        }

        const newSkills = [...currentSkills, skill];
        return this.userRepository.updateProfile(userId, { targetSkills: newSkills });
    }

    static async removeTargetSkill(userId: string, skill: string) {
        const user = await this.userRepository.findById(userId);
        if (!user) throw new AppError("User not found", 404);

        // @ts-ignore
        const currentSkills = (user.targetSkills || []) as string[];
        const newSkills = currentSkills.filter(s => s !== skill);

        return this.userRepository.updateProfile(userId, { targetSkills: newSkills });
    }
}
