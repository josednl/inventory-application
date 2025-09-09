import pool from '../pool.js';

export async function getUserLists(userId) {
	const result = await pool.query(
		'SELECT * FROM user_list WHERE user_id = $1 ORDER BY created_at ASC',
		[userId]
	);
	return result.rows;
}

export async function getUserListById(id, userId) {
	const result = await pool.query(
		`SELECT id, name, description, created_at
		 FROM user_list
		 WHERE id = $1 AND user_id = $2`,
		[id, userId]
	);
	return result.rows[0];
}

export async function createUserList(userId, name, description) {
	const result = await pool.query(
		'INSERT INTO user_list (user_id, name, description) VALUES ($1, $2, $3) RETURNING *',
		[userId, name, description]
	);
	return result.rows[0];
}

export async function updateUserList(listId, userId, name, description) {
	const result = await pool.query(
		'UPDATE user_list SET name = $1, description = $2 WHERE id = $3 AND user_id = $4 RETURNING *',
		[name, description, listId, userId]
	);
	return result.rows[0];
}

export async function deleteUserList(listId, userId) {
	await pool.query('DELETE FROM user_list WHERE id = $1 AND user_id = $2', [
		listId,
		userId,
	]);
}
