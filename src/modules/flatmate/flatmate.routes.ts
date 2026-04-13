import { Router } from 'express';
import { flatmateController } from './flatmate.controller';
import { authenticate } from '../../shared/middleware/auth.middleware';
import { validate } from '../../shared/middleware/validate.middleware';
import { createFlatmateProfileSchema, updateFlatmateProfileSchema } from './flatmate.schema';

const router = Router();

// All routes require auth
router.use(authenticate);

// Create profile
router.post('/my', validate(createFlatmateProfileSchema), flatmateController.createProfile);

// Update profile
router.put('/my', validate(updateFlatmateProfileSchema), flatmateController.updateProfile);

// Get my profile
router.get('/my', flatmateController.getMyProfile);

// Browse all profiles
router.get('/', flatmateController.browseProfiles);

export default router;