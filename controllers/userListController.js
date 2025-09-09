import {
	getUserLists,
	createUserList,
	updateUserList,
	deleteUserList,
	getUserListById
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

