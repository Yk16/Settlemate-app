import { Router } from 'express';
import { bookingController } from './booking.controller';
import { authenticate, requireRoles } from '../../shared/middleware/auth.middleware';
import { validate } from '../../shared/middleware/validate.middleware';
import { createBookingSchema, updateBookingStatusSchema } from './booking.schema';
import { UserRole } from '../../shared/types/enums';

const router = Router();

// Set up routes (All routes require auth)
router.use(authenticate);

// POST /api/v1/bookings - User requests a house
router.post('/', validate(createBookingSchema), bookingController.createBooking);

// GET /api/v1/bookings/my - User views their requested bookings
router.get('/my', bookingController.getMyBookings);

// GET /api/v1/bookings/owner/requests - Owner views requests for their houses
router.get('/owner/requests', requireRoles(UserRole.OWNER, UserRole.ADMIN), bookingController.getOwnerRequests);

// PUT /api/v1/bookings/:id/status - Accept/Reject/Cancel a booking request
router.put('/:id/status', validate(updateBookingStatusSchema), bookingController.updateBookingStatus);

export default router;