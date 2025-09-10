import { Router } from 'express'; 
import { getProfile } from '../controllers/userController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const userRouter = Router();

userRouter.get('/', requireAuth, getProfile);

export default userRouter;
