import prisma from '../../shared/database/prisma';
import { NotFoundError, ConflictError } from '../../shared/errors';
import { CreateFlatmateProfileInput, UpdateFlatmateProfileInput } from './flatmate.schema';

const toJson = (arr: string[]) => JSON.stringify(arr);
const parseJson = (str: string) => {
    try { return JSON.parse(str); } catch { return []; }
};

export class FlatmateService {
    /**
     * Create or update flatmate profile
     */
    async createProfile(userId: string, input: CreateFlatmateProfileInput) {
        const existing = await prisma.flatmateProfile.findUnique({
            where: { userId }
        });

        if (existing) {
            throw new ConflictError('Profile already exists. Use update instead.');
        }

        const profile = await prisma.flatmateProfile.create({
            data: {
                userId,
                budget: input.budget,
                lifestyle: toJson(input.lifestyle),
                lookingFor: toJson(input.lookingFor),
                occupation: input.occupation,
                bio: input.bio,
                moveInDate: input.moveInDate ? new Date(input.moveInDate) : undefined,
            }
        });

        return this.formatProfile(profile);
    }

    /**
     * Update flatmate profile
     */
    async updateProfile(userId: string, input: UpdateFlatmateProfileInput) {
        const existing = await prisma.flatmateProfile.findUnique({
            where: { userId }
        });

        if (!existing) {
            throw new NotFoundError('Profile not found. Please create one first.');
        }

        const dataToUpdate: any = { ...input };
        if (input.lifestyle !== undefined) dataToUpdate.lifestyle = toJson(input.lifestyle);
        if (input.lookingFor !== undefined) dataToUpdate.lookingFor = toJson(input.lookingFor);
        if (input.moveInDate) dataToUpdate.moveInDate = new Date(input.moveInDate);

        const profile = await prisma.flatmateProfile.update({
            where: { userId },
            data: dataToUpdate
        });

        return this.formatProfile(profile);
    }

    /**
     * Get current user's flatmate profile
     */
    async getMyProfile(userId: string) {
        const profile = await prisma.flatmateProfile.findUnique({
            where: { userId },
            include: { user: { select: { firstName: true, lastName: true, avatar: true } } }
        });

        if (!profile) {
            throw new NotFoundError('Profile not found');
        }

        return this.formatProfile(profile, true);
    }

    /**
     * Browse compatible roommates based on budget and simple text matching
     */
    async browseProfiles(userId: string, maxBudget?: number) {
        // Find other profiles
        const query: any = {
            where: { 
                userId: { not: userId } 
            },
            include: {
                user: { select: { firstName: true, lastName: true, avatar: true, gender: true } }
            },
            orderBy: { createdAt: 'desc' }
        };

        if (maxBudget) {
            query.where.budget = { lte: maxBudget };
        }

        const profiles = await prisma.flatmateProfile.findMany(query);
        return profiles.map(p => this.formatProfile(p, true));
    }

    private formatProfile(profile: any, includeUser = false) {
        const formatted = {
            ...profile,
            lifestyle: parseJson(profile.lifestyle),
            lookingFor: parseJson(profile.lookingFor),
        };
        return formatted;
    }
}

export const flatmateService = new FlatmateService();