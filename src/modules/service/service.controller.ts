import { Request, Response } from 'express';
import { marketplaceService } from './service.service';
import { asyncHandler, successResponse } from '../../shared/utils/response';

export class ServiceController {
    createListing = asyncHandler(async (req: Request, res: Response) => {
        const result = await marketplaceService.createListing(req.user!.userId, req.body);
        successResponse(res, result, 'Service listing created', 201);
    });

    getListings = asyncHandler(async (req: Request, res: Response) => {
        const result = await marketplaceService.getListings(req.query.type as string);
        successResponse(res, result);
    });

    bookService = asyncHandler(async (req: Request, res: Response) => {
        const result = await marketplaceService.bookService(req.user!.userId, req.body);
        successResponse(res, result, 'Service booked successfully');
    });
}

export const serviceController = new ServiceController();