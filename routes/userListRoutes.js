import express from 'express';
import {
	getUserListHandler,
	createUserListHandler,
	updateUserListHandler,
	deleteUserListHandler,
	addMediaItemToList,
} from '../controllers/userListController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const listRouter = express.Router();

listRouter.use(requireAuth);

listRouter.get('/:id', getUserListHandler);
listRouter.post('/', createUserListHandler);
listRouter.put('/:id', updateUserListHandler);
listRouter.delete('/:id', deleteUserListHandler);
listRouter.post('/:id/add', addMediaItemToList);

export default listRouter;
