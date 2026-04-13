import { Request, Response } from 'express';
import { flatmateService } from './flatmate.service';
import { asyncHandler, successResponse } from '../../shared/utils/response';

export class FlatmateController {
    /**
     * POST /api/v1/flatmates/my
     * Create a profile
     */
    createProfile = asyncHandler(async (req: Request, res: Response) => {
        const userId = req.user!.userId;
        const result = await flatmateService.createProfile(userId, req.body);
        successResponse(res, result, 'Flatmate profile created', 201);
    });

    /**
     * PUT /api/v1/flatmates/my
     * Update a profile
     */
    updateProfile = asyncHandler(async (req: Request, res: Response) => {
        const userId = req.user!.userId;
        const result = await flatmateService.updateProfile(userId, req.body);
        successResponse(res, result, 'Flatmate profile updated');
    });

    /**
     * GET /api/v1/flatmates/my
     * Get user's own profile
     */
    getMyProfile = asyncHandler(async (req: Request, res: Response) => {
        const userId = req.user!.userId;
        const result = await flatmateService.getMyProfile(userId);
        successResponse(res, result);
    });

    /**
     * GET /api/v1/flatmates
     * Browse compatible profiles
     */
    browseProfiles = asyncHandler(async (req: Request, res: Response) => {
        const userId = req.user!.userId;
        const { maxBudget } = req.query;
        const budgetParam = maxBudget ? Number(maxBudget) : undefined;
        
        const result = await flatmateService.browseProfiles(userId, budgetParam);
        successResponse(res, result);
    });
}

export const flatmateController = new FlatmateController();