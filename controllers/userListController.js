import {
	getUserLists,
	createUserList,
	updateUserList,
	deleteUserList,
	getUserListById,
	addMediaItemToUserList
} from '../db/models/userListModel.js';

export async function getUserListHandler(req, res, next) {
	try {
		const list = await getUserListById(req.params.id, req.user.id);
		if (!list) {
			req.flash('error', 'List not found.');
			return res.redirect('/dashboard');
		}
		res.render('lists/show', { list });
	} catch (err) {
		next(err);
	}
}

export async function createUserListHandler(req, res, next) {
	try {
		const { name, description } = req.body;
		const newList = await createUserList(req.user.id, name, description);
        if (req.headers['content-type'] === 'application/json') {
			return res.status(201).json(newList);
		}

		req.flash('success', 'List created successfully.');
		res.redirect('/dashboard');
	} catch (err) {
		next(err);
	}
}

export async function editUserListForm(req, res, next) {
	try {
		const list = await getUserListById(req.params.id, req.user.id);
		if (!list) {
			req.flash('error', 'List not found.');
			return res.redirect('/dashboard');
		}
		res.render('lists/edit', { list });
	} catch (err) {
		next(err);
	}
}

export async function updateUserListHandler(req, res, next) {
	try {
		const { name, description } = req.body;
		const newList = await updateUserList(req.params.id, req.user.id, name, description);
        if (req.headers['content-type'] === 'application/json') {
			return res.status(201).json(newList);
		}

		res.status(200).json({ success: true });
	} catch (err) {
		console.error(err);
		res.status(500).json({ error: 'Error updating list' });
	}
}

export async function deleteUserListHandler(req, res, next) {
	try {
		const newList = await deleteUserList(req.params.id, req.user.id);
        if (req.headers['content-type'] === 'application/json') {
			return res.status(201).json(newList);
		}

		res.status(204).end();
	} catch (err) {
		console.error(err);
		res.status(500).json({ error: 'Error deleting list' });
	}
}

export const addMediaItemToList = async (req, res) => {
	try {
		const { imdbID, title, poster, year, synopsis } = req.body;
		const listId = req.params.id;
		const userId = req.user.id;

		const result = await addMediaItemToUserList({ userId, listId, imdbID, title, poster, year, synopsis });

		if (!result.success) {
			return res.status(200).json({ success: false, message: result.message });
		}

		return res.status(200).json({ success: true, message: 'Item added successfully!' });
	} catch (err) {
		console.error('Error adding item:', err);
		if (err.message === 'List does not belong to user') {
			return res.status(403).json({ error: 'Not your list' });
		}
		res.status(500).json({ error: 'Server error' });
	}
};
