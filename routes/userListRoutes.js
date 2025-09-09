import express from 'express';
import {
	getUserListHandler,
	createUserListHandler,
	updateUserListHandler,
	deleteUserListHandler
} from '../controllers/userListController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const listRouter = express.Router();

listRouter.use(requireAuth);

listRouter.get('/:id', getUserListHandler);
listRouter.post('/', createUserListHandler);        
listRouter.put('/:id', updateUserListHandler);      
listRouter.delete('/:id', deleteUserListHandler);   

export default listRouter;
