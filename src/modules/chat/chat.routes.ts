import { Router } from 'express';
import { chatController } from './chat.controller';
import { authenticate } from '../../shared/middleware/auth.middleware';

const router = Router();

// All routes require auth
router.use(authenticate);

// Get all chat rooms for current user
router.get('/rooms/my', chatController.getMyRooms);

// Get chat history for a specific room
router.get('/:roomId', chatController.getChatHistory);

export default router;