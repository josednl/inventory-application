import { Router } from 'express';
import {
	createUserListHandler,
	updateUserListHandler,
	deleteUserListHandler,
	addMediaItemToList,
} from '../controllers/userListController.js';
import {
	updateProfile,
	deleteAccount,
	upload,
	validateProfileUpdate,
} from '../controllers/userController.js';
import { getMediaDetails, saveUserMediaData } from '../controllers/mediaController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { handleMulterError } from '../middleware/uploadMiddleware.js';
import { getUserLists } from '../db/models/userListModel.js';

const apiRouter = Router();

apiRouter.use(requireAuth);

apiRouter.get('/lists', async (req, res) => {
	try {
		const lists = await getUserLists(req.user.id);
		res.json(lists);
	} catch (error) {
		console.error('Error in /api/lists:', error);
		res.status(500).json({ error: 'Server error fetching lists' });
	}
});

apiRouter.post('/lists', createUserListHandler);
apiRouter.put('/lists/:id', updateUserListHandler);
apiRouter.delete('/lists/:id', deleteUserListHandler);
apiRouter.post('/lists/:id/add', addMediaItemToList);

apiRouter.post(
	'/profile',
	upload.single('avatar'),
	handleMulterError,
	validateProfileUpdate,
	updateProfile
);
apiRouter.post('/profile/delete-account', deleteAccount);

apiRouter.get('/media/:imdbID', getMediaDetails);
apiRouter.post('/media/user-data', saveUserMediaData); 

export default apiRouter;
