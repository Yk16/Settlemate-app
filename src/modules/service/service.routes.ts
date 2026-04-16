import { Router } from 'express';
import { serviceController } from './service.controller';
import { validateRequest } from '../../shared/middleware/validate.middleware';
import { authenticate, requireRoles } from '../../shared/middleware/auth.middleware';
import { UserRole } from '../../shared/types/enums';
import { createListingSchema, bookServiceSchema } from './service.schema';

const router = Router();

// Public routes (or authenticated depending on logic, let's keep authenticated for simplicity)
router.use(authenticate);

// Get listings
router.get('/', serviceController.getListings);

// Book a service
router.post(
    '/book',
    validateRequest(bookServiceSchema),
    serviceController.bookService
);

// Create a service listing (Provider or Admin only)
// Note: SettleMate handles providers via UserRole.PROVIDER
router.post(
    '/',
    requireRoles(UserRole.PROVIDER, UserRole.ADMIN),
    validateRequest(createListingSchema),
    serviceController.createListing
);

export default router;