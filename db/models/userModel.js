import pool from '../pool.js';
import bcrypt from 'bcryptjs';
import path from 'path';
import fs from 'fs';

async function createDefaultLists(userId) {
	const defaultLists = [
		{ name: 'To Watch', description: 'Media I plan to watch' },
		{
			name: 'Currently Watching',
			description: 'Media I am currently watching',
		},
		{ name: 'Completed', description: 'Media I have finished' },
	];

	const client = await pool.connect();
	try {
		await client.query('BEGIN');
		for (const list of defaultLists) {
			await client.query(
				'INSERT INTO user_list (user_id, name, description) VALUES ($1, $2, $3)',
				[userId, list.name, list.description]
			);
			await client.query('COMMIT');
		}
	} catch (error) {
		await client.query('ROLLBACK');
		throw error;
	} finally {
		client.release();
	}
}

async function findUserByUsername(username) {
	const result = await pool.query(
		'SELECT * FROM user_account WHERE username = $1',
		[username]
	);
	return result.rows[0];
}

async function findUserByEmail(email) {
	const result = await pool.query(
		'SELECT * FROM user_account WHERE email = $1',
		[email]
	);
	return result.rows[0];
}

async function findUserById(id) {
	const result = await pool.query(
		'SELECT * FROM user_account WHERE id = $1',
		[id]
	);
	return result.rows[0];
}

async function createUser(username, password) {
	const client = await pool.connect();
	try {
		const saltRounds = 10;
		const passwordHash = await bcrypt.hash(password, saltRounds);

		const result = await client.query(
			'INSERT INTO user_account (username, password_hash) VALUES ($1, $2) RETURNING id',
			[username, passwordHash]
		);
		const userId = result.rows[0].id;

		await createDefaultLists(userId);
	} catch (error) {
		throw error;
	} finally {
		client.release();
	}
}

async function updateUser(id, userData) {
    const fields = [];
    const values = [id];
    let queryIndex = 2;

    if (userData.username !== undefined) {
        fields.push(`username = $${queryIndex++}`);
        values.push(userData.username);
    }
    if (userData.email !== undefined) {
        fields.push(`email = $${queryIndex++}`);
        values.push(userData.email);
    }
	
    if (userData.password_hash !== null && userData.password_hash !== undefined) { 
        fields.push(`password_hash = $${queryIndex++}`);
        values.push(userData.password_hash);
    }
    if (userData.avatar_url !== undefined) {
        fields.push(`avatar_url = $${queryIndex++}`);
        values.push(userData.avatar_url);
    }
    if (userData.bio !== undefined) {
        fields.push(`bio = $${queryIndex++}`);
        values.push(userData.bio);
    }

    if (fields.length === 0) {
        throw new Error('No fields to update.');
    }

    const queryText = `UPDATE user_account SET ${fields.join(', ')} WHERE id = $1 RETURNING id, username, email, avatar_url, bio`;
	const result = await pool.query(queryText, values);
    return result.rows[0];
}

async function deleteUser(userId) {
    const client = await pool.connect();
    try {

        const userResult = await client.query('SELECT avatar_url FROM user_account WHERE id = $1', [userId]);
        const avatarUrl = userResult.rows[0]?.avatar_url;

		await client.query('BEGIN');

        await client.query('DELETE FROM user_list WHERE user_id = $1', [userId]);

        await client.query('DELETE FROM user_sessions WHERE sess->>\'passport\' = $1', [userId.toString()]);

        await client.query('DELETE FROM user_account WHERE id = $1', [userId]);

        await client.query('COMMIT');

        if (avatarUrl && avatarUrl.startsWith('/uploads/avatars/')) {
            const filePath = path.join(process.cwd(), 'public', avatarUrl);
            fs.unlink(filePath, (err) => {
                if (err) {
					if (err.code !== 'ENOENT') {
                    	console.error('Error deleting avatar file:', err);
					}
                }
            });
        }
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
}

export { createUser, findUserByUsername, findUserByEmail, findUserById, updateUser, deleteUser };
