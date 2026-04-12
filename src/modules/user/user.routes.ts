import { Router } from 'express';
import { userController } from './user.controller';
import { validate } from '../../shared/middleware/validate.middleware';
import { authenticate, requireRoles } from '../../shared/middleware/auth.middleware';
import {
    updateProfileSchema,
    changePasswordSchema,
    kycSubmitSchema,
    updateUserStatusSchema,
    userListQuerySchema,
} from './user.schema';

const router = Router();

// ============================================
// USER ROUTES (authenticated)
// ============================================

/**
 * @route   GET /api/v1/users/me
 * @desc    Get current user profile
 * @access  Private
 */
router.get('/me', authenticate, userController.getProfile);

/**
 * @route   PUT /api/v1/users/me
 * @desc    Update current user profile
 * @access  Private
 */
router.put('/me', authenticate, validate(updateProfileSchema), userController.updateProfile);

/**
 * @route   POST /api/v1/users/me/password
 * @desc    Change password
 * @access  Private
 */
router.post('/me/password', authenticate, validate(changePasswordSchema), userController.changePassword);

/**
 * @route   POST /api/v1/users/kyc
 * @desc    Submit KYC documents
 * @access  Private
 */
router.post('/kyc', authenticate, validate(kycSubmitSchema), userController.submitKYC);

/**
 * @route   GET /api/v1/users/kyc/status
 * @desc    Get KYC verification status
 * @access  Private
 */
router.get('/kyc/status', authenticate, userController.getKYCStatus);

/**
 * @route   GET /api/v1/users/:id/public
 * @desc    Get public user profile
 * @access  Private
 */
router.get('/:id/public', authenticate, userController.getPublicProfile);

export default router;
