import { Router } from 'express'; 
import { getProfile, validateProfileUpdate, updateProfile, upload } from '../controllers/userController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const userRouter = Router();

userRouter.get('/', requireAuth, getProfile);
userRouter.post('/', requireAuth, upload.single('avatar'), validateProfileUpdate, updateProfile);

export default userRouter;
