import { Pool } from 'pg';

const pool = new Pool({
	host: process.env.PGHOST,
	user: process.env.PGUSER,
	database: process.env.PGDATABASE,
	password: process.env.PASSWORD,
	port: process.env.PGPORT,
});

pool.on('error', (err) => {
	console.error('Unexpected PG client error', err);
	process.exit(-1);
});

export default pool;
