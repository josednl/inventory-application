import { Router } from 'express'; 
import { getProfile, updateProfile, upload, deleteAccount, validateProfileUpdate } from '../controllers/userController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { handleMulterError } from '../middleware/uploadMiddleware.js';

const userRouter = Router();

userRouter.get('/', requireAuth, getProfile);
userRouter.post('/', requireAuth, upload.single('avatar'), handleMulterError, validateProfileUpdate, updateProfile);
userRouter.post('/delete-account', requireAuth, deleteAccount);

export default userRouter;
