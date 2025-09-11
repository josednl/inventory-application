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

export async function addMediaItemToUserList({
	userId,
	listId,
	imdbID,
	title,
	poster,
	year,
	plot,
}) {
	const listRes = await pool.query(
		'SELECT * FROM user_list WHERE id = $1 AND user_id = $2',
		[listId, userId]
	);
	if (listRes.rowCount === 0) {
		throw new Error('List does not belong to user');
	}

	let mediaItemId;

	const existing = await pool.query(
		'SELECT id FROM media_item WHERE external_id = $1',
		[imdbID]
	);
	if (existing.rowCount > 0) {
		mediaItemId = existing.rows[0].id;
	} else {
		const insert = await pool.query(
			`INSERT INTO media_item (external_id, title, plot, date, cover_image_url)
			 VALUES ($1, $2, $3, $4, $5)
			 RETURNING id`,
			[imdbID, title, plot, year, poster]
		);
		mediaItemId = insert.rows[0].id;
	}

	const existingEntry = await pool.query(
		'SELECT id FROM user_list_entry WHERE user_list_id = $1 AND media_item_id = $2',
		[listId, mediaItemId]
	);

	if (existingEntry.rowCount > 0) {
		return { success: false, message: 'Item is already in the list' };
	}

	await pool.query(
		`INSERT INTO user_list_entry (user_list_id, media_item_id)
		 VALUES ($1, $2)`,
		[listId, mediaItemId]
	);

	return { success: true };
}

export async function getMediaItemsByListId(listId) {
	const client = await pool.connect();
	try {
		const query = `
            SELECT
                t2.external_id AS imdbID,
                t2.title,
                t2.plot,
                t2.date AS year,
                t2.cover_image_url AS poster
            FROM user_list_entry AS t1
            JOIN media_item AS t2 ON t1.media_item_id = t2.id
            WHERE t1.user_list_id = $1
            ORDER BY t1.id DESC;
        `;
		const result = await client.query(query, [listId]);
		return result.rows;
	} finally {
		client.release();
	}
}

export async function getUserMediaDataAndLists(userId, imdbID) {
	const client = await pool.connect();
	try {
		const mediaItemQuery =
			'SELECT id FROM media_item WHERE external_id = $1';
		const mediaItemResult = await client.query(mediaItemQuery, [imdbID]);
		const mediaItemId = mediaItemResult.rows[0]?.id;

		if (!mediaItemId) {
			return { userData: null, userLists: [] };
		}

		const userDataQuery =
			'SELECT * FROM user_media_data WHERE user_id = $1 AND media_item_id = $2';
		const userDataResult = await client.query(userDataQuery, [
			userId,
			mediaItemId,
		]);
		const userData = userDataResult.rows[0] || null;
		const userListsQuery = `
            SELECT ul.name
            FROM user_list_entry AS ule
            JOIN user_list AS ul ON ule.user_list_id = ul.id
            WHERE ule.media_item_id = $1 AND ul.user_id = $2;
        `;
		const userListsResult = await client.query(userListsQuery, [
			mediaItemId,
			userId,
		]);
		const userLists = userListsResult.rows.map((row) => row.name);

		return { userData, userLists };
	} finally {
		client.release();
	}
}

export async function getOrCreateMediaItem(mediaData) {
    const client = await pool.connect();
    try {
        const query = `
            INSERT INTO media_item (external_id, title, plot, date, cover_image_url)
            VALUES ($1, $2, $3, $4, $5)
            ON CONFLICT (external_id) DO UPDATE SET
                title = EXCLUDED.title,
                plot = EXCLUDED.plot,
                date = EXCLUDED.date,
                cover_image_url = EXCLUDED.cover_image_url
            RETURNING id;
        `;
        const values = [
            mediaData.imdbID,
            mediaData.title,
            mediaData.plot,
            mediaData.year,
            mediaData.poster
        ];
        const result = await client.query(query, values);
        return result.rows[0].id;
    } finally {
        client.release();
    }
}

export async function upsertUserMediaData(userId, imdbID, data) {
    const client = await pool.connect();
    try {
        const query = `
            INSERT INTO user_media_data (user_id, media_item_id, score, status, notes)
            VALUES ($1, $2, $3, $4, $5)
            ON CONFLICT (user_id, media_item_id) DO UPDATE
            SET score = $3, status = $4, notes = $5
            RETURNING *;
        `;
        const values = [userId, imdbID, data.score, data.status, data.notes];
        const result = await client.query(query, values);
        return result.rows[0];
    } finally {
        client.release();
    }
}
