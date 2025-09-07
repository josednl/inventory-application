import { Router } from 'express'; 
import { getProfile, updateProfile, deleteAccount } from '../controllers/userController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const userRouter = Router();

userRouter.get('/', requireAuth, getProfile);
userRouter.post('/', requireAuth, updateProfile);
userRouter.post('/delete-account', requireAuth, deleteAccount);

export default userRouter;
