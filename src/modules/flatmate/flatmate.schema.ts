import { z } from 'zod';

export const createFlatmateProfileSchema = z.object({
    body: z.object({
        budget: z.number().positive(),
        lifestyle: z.array(z.string()).optional().default([]),
        lookingFor: z.array(z.string()).optional().default([]),
        occupation: z.string().optional(),
        bio: z.string().optional(),
        moveInDate: z.string().datetime().optional()
    })
});

export const updateFlatmateProfileSchema = z.object({
    body: z.object({
        budget: z.number().positive().optional(),
        lifestyle: z.array(z.string()).optional(),
        lookingFor: z.array(z.string()).optional(),
        occupation: z.string().optional(),
        bio: z.string().optional(),
        moveInDate: z.string().datetime().optional()
    })
});

export type CreateFlatmateProfileInput = z.infer<typeof createFlatmateProfileSchema>['body'];
export type UpdateFlatmateProfileInput = z.infer<typeof updateFlatmateProfileSchema>['body'];
