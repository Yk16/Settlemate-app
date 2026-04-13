import { Request, Response } from 'express';
import { bookingService } from './booking.service';
import { asyncHandler, successResponse } from '../../shared/utils/response';

export class BookingController {
    /**
     * POST /api/v1/bookings
     * Create a new booking request
     */
    createBooking = asyncHandler(async (req: Request, res: Response) => {
        const userId = req.user!.userId;
        const result = await bookingService.createBooking(userId, req.body);
        successResponse(res, result, 'House booking request sent successfully', 201);
    });

    /**
     * PUT /api/v1/bookings/:id/status
     * Accept, reject, or cancel a booking request
     */
    updateBookingStatus = asyncHandler(async (req: Request, res: Response) => {
        const userId = req.user!.userId;
        const userRole = req.user!.role;
        const { id } = req.params;
        const { status } = req.body;

        const result = await bookingService.updateBookingStatus(id, userId, userRole, status);
        successResponse(res, result, `Booking status updated to ${status}`);
    });

    /**
     * GET /api/v1/bookings/my
     * Get booking requests made by the current user (tenant)
     */
    getMyBookings = asyncHandler(async (req: Request, res: Response) => {
        const result = await bookingService.getUserBookings(req.user!.userId);
        successResponse(res, result);
    });

    /**
     * GET /api/v1/bookings/owner/requests
     * Get booking requests for the owner's houses
     */
    getOwnerRequests = asyncHandler(async (req: Request, res: Response) => {
        const result = await bookingService.getOwnerBookings(req.user!.userId);
        successResponse(res, result);
    });
}

export const bookingController = new BookingController();