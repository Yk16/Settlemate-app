import { Router } from 'express';
import { bookingController } from './booking.controller';
import { validateRequest } from '../../shared/middleware/validate.middleware';
import { authenticate, requireRoles } from '../../shared/middleware/auth.middleware';
import { UserRole } from '../../shared/types/enums';
import { createBookingSchema, updateBookingStatusSchema, getBookingSchema } from './booking.schema';

const router = Router();

// Protect all routes with authentication
router.use(authenticate);

// Create a booking request (ONLY users can request?) Wait, UserRole.USER? Let's allow users to book
router.post(
    '/',
    requireRoles(UserRole.USER),
    validateRequest(createBookingSchema),
    bookingController.createBooking
);

// Get tenant's requests (My Bookings)
router.get(
    '/my',
    requireRoles(UserRole.USER),
    bookingController.getMyBookings
);

// Get owner's incoming requests
router.get(
    '/owner/my',
    requireRoles(UserRole.OWNER),
    bookingController.getOwnerBookings
);

// Get specific booking details
router.get(
    '/:id',
    validateRequest(getBookingSchema),
    bookingController.getBooking
);

// Update booking status (User cancels, Owner accepts/rejects)
router.put(
    '/:id/status',
    validateRequest(updateBookingStatusSchema),
    bookingController.updateBookingStatus
);

export default router;