import prisma from '../../shared/database/prisma';
import { NotFoundError, ValidationError } from '../../shared/errors';
import { UpdateFlatmateProfileInput, SearchFlatmatesQuery } from './flatmate.schema';

export class FlatmateService {
    /**
     * Get or create a user's flatmate profile
     */
    async getProfile(userId: string) {
        let profile = await prisma.flatmateProfile.findUnique({
            where: { userId },
            include: {
                user: {
                    select: {
                        firstName: true,
                        lastName: true,
                        gender: true,
                        avatar: true,
                        dateOfBirth: true,
                    },
                },
            },
        });

        if (!profile) {
            // Auto-create empty profile
            profile = await prisma.flatmateProfile.create({
                data: {
                    userId,
                    budget: 0,
                    lifestyle: '[]',
                    lookingFor: '[]',
                },
                include: {
                    user: {
                        select: {
                            firstName: true,
                            lastName: true,
                            gender: true,
                            avatar: true,
                            dateOfBirth: true,
                        },
                    },
                },
            });
        }

        return {
            ...profile,
            lifestyle: JSON.parse(profile.lifestyle),
            lookingFor: JSON.parse(profile.lookingFor),
        };
    }

    /**
     * Update user's flatmate preferences
     */
    async updateProfile(userId: string, input: UpdateFlatmateProfileInput) {
        let profile = await prisma.flatmateProfile.findUnique({ where: { userId } });

        const dataToUpdate: any = {};
        if (input.budget !== undefined) dataToUpdate.budget = input.budget;
        if (input.lifestyle !== undefined) dataToUpdate.lifestyle = JSON.stringify(input.lifestyle);
        if (input.lookingFor !== undefined) dataToUpdate.lookingFor = JSON.stringify(input.lookingFor);
        if (input.occupation !== undefined) dataToUpdate.occupation = input.occupation;
        if (input.bio !== undefined) dataToUpdate.bio = input.bio;
        if (input.moveInDate !== undefined) dataToUpdate.moveInDate = new Date(input.moveInDate);

        if (!profile) {
            profile = await prisma.flatmateProfile.create({
                data: {
                    userId,
                    budget: input.budget || 0,
                    lifestyle: input.lifestyle ? JSON.stringify(input.lifestyle) : '[]',
                    lookingFor: input.lookingFor ? JSON.stringify(input.lookingFor) : '[]',
                    ...dataToUpdate,
                },
            });
        } else {
            profile = await prisma.flatmateProfile.update({
                where: { userId },
                data: dataToUpdate,
            });
        }

        return {
            ...profile,
            lifestyle: JSON.parse(profile.lifestyle),
            lookingFor: JSON.parse(profile.lookingFor),
        };
    }

    /**
     * Browse potential roommates
     */
    async searchFlatmates(userId: string, query: SearchFlatmatesQuery) {
        const { minBudget, maxBudget, lifestyle, page = 1, limit = 10 } = query;
        const skip = (page - 1) * limit;

        const where: any = {
            // Exclude current user from results
            userId: { not: userId },
        };

        if (minBudget || maxBudget) {
            where.budget = {};
            if (minBudget) where.budget.gte = minBudget;
            if (maxBudget) where.budget.lte = maxBudget;
        }

        // lifestyle filter is an array string in SQLite, we might just use LIKE for simplicity
        if (lifestyle) {
            const traits = lifestyle.split(',').map(t => t.trim());
            if (traits.length > 0) {
                // SQLite JSON matching is tricky, using simple matching across conditions
                // e.g. at least one trait matched
                where.OR = traits.map(trait => ({
                    lifestyle: { contains: `"${trait}"` }
                }));
            }
        }

        const [total, profiles] = await Promise.all([
            prisma.flatmateProfile.count({ where }),
            prisma.flatmateProfile.findMany({
                where,
                skip,
                take: limit,
                include: {
                    user: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            avatar: true,
                            gender: true,
                            occupation: true,
                        },
                    },
                },
            }),
        ]);

        return {
            profiles: profiles.map(p => ({
                ...p,
                lifestyle: JSON.parse(p.lifestyle),
                lookingFor: JSON.parse(p.lookingFor),
            })),
            pagination: { page, limit, total },
        };
    }
}

export const flatmateService = new FlatmateService();