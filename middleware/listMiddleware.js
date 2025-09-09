import { getUserLists } from '../db/models/userListModel.js';

export const injectUserLists = async (req, res, next) => {
	if (!req.user) {
		res.locals.userLists = [];
		return next();
	}

	try {
		const lists = await getUserLists(req.user.id);
		res.locals.userLists = lists;
		next();
	} catch (err) {
		console.error('Error loading user lists:', err);
		res.locals.userLists = [];
		next();
	}
};
