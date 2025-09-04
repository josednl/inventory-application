import dotenv from 'dotenv';
import { Client } from 'pg';

dotenv.config();

const SQL = `
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS media_type (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT
);

CREATE TABLE IF NOT EXISTS media_item (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    synopsis TEXT,
    release_date DATE,
    cover_image_url TEXT,
    media_type_id UUID REFERENCES media_type(id) ON DELETE RESTRICT,
    status VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS genre (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT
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

CREATE TABLE IF NOT EXISTS media_item_genre (
    media_item_id UUID REFERENCES media_item(id) ON DELETE RESTRICT,
    genre_id UUID REFERENCES genre(id) ON DELETE RESTRICT,
    PRIMARY KEY (media_item_id, genre_id)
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
    media_item_id UUID REFERENCES media_item(id) ON DELETE CASCADE,
    status VARCHAR(50),
    score DECIMAL(4, 2),
    progress INT,
    started_at TIMESTAMP,
    finished_at TIMESTAMP,
    notes TEXT
);

CREATE TABLE IF NOT EXISTS review (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES user_account(id) ON DELETE CASCADE,
    media_item_id UUID REFERENCES media_item(id) ON DELETE CASCADE,
    score DECIMAL(4, 2) CHECK (score >= 0 AND score <= 10),
    title VARCHAR(255),
    body TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO media_type (name, description) VALUES
  ('Movie', 'Feature films'),
  ('TV Series', 'Television or streaming series'),
  ('Book', 'Books and novels');

INSERT INTO genre (name, description) VALUES
  ('Action', 'Fast‑paced, physical confrontations'),
  ('Drama', 'Serious, story‑driven narratives'),
  ('Comedy', 'Lighthearted, humorous content'),
  ('Fantasy', 'Magical or supernatural themes'),
  ('Sci‑Fi', 'Science fiction, futuristic'),
  ('Romance', 'Love‑centered plots'),
  ('Horror', 'Designed to scare or unsettle'),
  ('Mystery', 'Suspense, puzzles, investigations');

`;

// INSERT INTO user_list (user_id, name, description) VALUES
//   ($1, 'To Watch', 'Media I plan to watch'),
//   ($1, 'Currently Watching', 'Media I am currently watching'),
//   ($1, 'Completed', 'Media I have finished');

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
