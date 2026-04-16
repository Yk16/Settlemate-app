import { Router } from 'express';
import { flatmateController } from './flatmate.controller';
import { validateRequest } from '../../shared/middleware/validate.middleware';
import { authenticate } from '../../shared/middleware/auth.middleware';
import { updateFlatmateProfileSchema, searchFlatmatesSchema } from './flatmate.schema';

const router = Router();

// Protect all routes
router.use(authenticate);

// Get my flatmate profile
router.get('/me', flatmateController.getMyProfile);

// Update my preferences
router.put('/me', validateRequest(updateFlatmateProfileSchema), flatmateController.updateMyProfile);

// Browse potential flatmates
router.get('/', validateRequest(searchFlatmatesSchema), flatmateController.browseFlatmates);

export default router;