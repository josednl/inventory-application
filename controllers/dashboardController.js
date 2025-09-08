import { getRandomMedia } from '../services/omdb.js';

export const getDashboard = async (req, res, next) => {
	try {
		const [randomPopular] = await Promise.all([getRandomMedia(10)]);

		const shuffle = (arr) => arr.sort(() => 0.5 - Math.random());

		res.render('dashboard', {
			user: req.user,
			random: shuffle(randomPopular),
		});
	} catch (error) {
		console.error('Error rendering dashboard:', error.message);
		next(error);
	}
};
