import axios from 'axios';
import { titles } from '../utils/mediaList.js';
import dotenv from 'dotenv';
dotenv.config();

const API_KEY = process.env.OMDB_API_KEY;

if (!API_KEY) {
	throw new Error('OMDB_API_KEY is not defined.');
}

// Axios instance
const omdbClient = axios.create({
	baseURL: 'https://www.omdbapi.com/',
	params: {
		apikey: API_KEY,
	},
});

export async function searchOMDb(query, type = '') {
	const response = await omdbClient.get('/', {
		params: { s: query, type },
	});

	if (response.data.Response === 'False') {
		console.warn(`OMDb search error: ${response.data.Error}`);
		return [];
	}

	return response.data.Search || [];
}

export async function getDetailsById(imdbID) {
	const response = await omdbClient.get('/', {
		params: { i: imdbID, plot: 'full' },
	});

	if (response.data.Response === 'False') {
		console.warn(`OMDb detail error: ${response.data.Error}`);
		return null;
	}

	return response.data;
}

export async function getRandomMedia(count = 3) {
	const shuffled = [...titles].sort(() => 0.5 - Math.random());
	const selected = shuffled.slice(0, count);

	const results = await Promise.all(
		selected.map(async (title) => {
			try {
				const search = await searchOMDb(title);
				const firstResult = search?.[0];
				if (!firstResult) return null;

				const details = await getDetailsById(firstResult.imdbID);
				return details;
			} catch (err) {
				console.warn(`Error searching ${title}:`, err.message);
				return null;
			}
		})
	);

	return results.filter(Boolean);
}
