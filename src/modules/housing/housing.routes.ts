import { Router } from 'express';
import { UserRole } from '../../shared/types/enums';
import { housingController } from './housing.controller';
import { validate } from '../../shared/middleware/validate.middleware';
import { authenticate, requireRoles, optionalAuth } from '../../shared/middleware/auth.middleware';
import {
    createHouseSchema,
    updateHouseSchema,
    houseListQuerySchema,
    houseIdParamSchema,
} from './housing.schema';

const router = Router();

// ============================================
// PUBLIC ROUTES (with optional auth)
// ============================================

/**
 * @route   GET /api/v1/houses
 * @desc    List houses with filters and pagination
 * @access  Public (optional auth for view tracking)
 */
router.get('/', validate(houseListQuerySchema, 'query'), housingController.listHouses);

/**
 * @route   GET /api/v1/houses/:id
 * @desc    Get house details
 * @access  Public (optional auth for view tracking)
 */
router.get('/:id', optionalAuth, validate(houseIdParamSchema, 'params'), housingController.getHouse);

// ============================================
// OWNER ROUTES (authenticated + OWNER role)
// ============================================

/**
 * @route   GET /api/v1/houses/owner/my
 * @desc    Get current owner's listings
 * @access  OWNER only
 */
router.get('/owner/my', authenticate, requireRoles(UserRole.OWNER), validate(houseListQuerySchema, 'query'), housingController.getMyHouses);

/**
 * @route   POST /api/v1/houses
 * @desc    Create new house listing
 * @access  OWNER only
 */
router.post('/', authenticate, requireRoles(UserRole.OWNER), validate(createHouseSchema), housingController.createHouse);

/**
 * @route   PUT /api/v1/houses/:id
 * @desc    Update house listing
 * @access  OWNER only (own listings)
 */
router.put('/:id', authenticate, requireRoles(UserRole.OWNER), validate(houseIdParamSchema, 'params'), validate(updateHouseSchema), housingController.updateHouse);

/**
 * @route   DELETE /api/v1/houses/:id
 * @desc    Delete house listing
 * @access  OWNER only (own listings)
 */
router.delete('/:id', authenticate, requireRoles(UserRole.OWNER), validate(houseIdParamSchema, 'params'), housingController.deleteHouse);

// ============================================
// USER ROUTES (authenticated)
// ============================================

/**
 * @route   POST /api/v1/houses/:id/inquiry
 * @desc    Record inquiry when user contacts owner
 * @access  Authenticated users
 */
router.post('/:id/inquiry', authenticate, validate(houseIdParamSchema, 'params'), housingController.recordInquiry);

export default router;
