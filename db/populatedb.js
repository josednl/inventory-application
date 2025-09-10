import dotenv from 'dotenv';
import { Client } from 'pg';

dotenv.config();

const SQL = `
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS media_item (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    external_id VARCHAR(20) UNIQUE,
    title VARCHAR(255) NOT NULL,
    synopsis TEXT,
    date VARCHAR(50),
    cover_image_url TEXT,
    media_type VARCHAR(50),
    status VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_account (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE,
    password_hash TEXT NOT NULL,
    avatar_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    bio TEXT
);

CREATE TABLE IF NOT EXISTS user_list (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES user_account(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_list_entry (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_list_id UUID REFERENCES user_list(id) ON DELETE CASCADE,
    media_item_id UUID REFERENCES media_item(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS user_media_data (
    user_id UUID REFERENCES user_account(id) ON DELETE CASCADE,
    media_item_id UUID REFERENCES media_item(id) ON DELETE CASCADE,
    status VARCHAR(50),
    score DECIMAL(4, 2),
    progress INT,
    started_at TIMESTAMP,
    finished_at TIMESTAMP,
    notes TEXT,
    PRIMARY KEY (user_id, media_item_id)
);
`;

async function main() {
	console.log('Seeding...');
	const client = new Client({
		user: process.env.PGUSER,
		password: process.env.PGPASSWORD,
		host: process.env.PGHOST,
		port: process.env.PGPORT,
		database: process.env.PGDATABASE,
	});
	try {
		await client.connect();
		await client.query(SQL);
		console.log('Seed complete');
	} catch (err) {
		console.error('Error during seeding:', err);
	} finally {
		await client.end();
	}
}

main();
