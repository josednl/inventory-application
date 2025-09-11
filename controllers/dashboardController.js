import { getRandomMedia, searchOMDb } from '../services/omdb.js';
import { getTestMediaResults } from '../utils/getTestMedia.js';

export const getDashboard = async (req, res, next) => {
	try {
		const randomPopular = await getRandomMedia(3);

		const shuffle = (arr) => arr.sort(() => 0.5 - Math.random());

		res.render('dashboard', {
			random: shuffle(randomPopular),
			// random: getTestMediaResults(),
		});
	} catch (error) {
		console.error('Error rendering dashboard:', error.message);
		next(error);
	}
};

export const getSearchResults = async (req, res, next) => {
	const query = req.query.query;
	if (!query) {
		return res.redirect('/dashboard');
	}

	try {
		const searchResults = await searchOMDb(query);
		res.render('search-results', {
			query: query,
			results: searchResults,
		});
	} catch (error) {
		console.error('Error performing search:', error.message);
		return next(error);
	}
};
