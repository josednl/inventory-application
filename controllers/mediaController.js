import { getDetailsById } from '../services/omdb.js';

export const getMediaDetails = async (req, res, next) => {
    try {
        const { imdbID } = req.params;
        const details = await getDetailsById(imdbID);
        if (details) {
            res.json(details);
        } else {
            res.status(404).json({ error: 'Title not found' });
        }
    } catch (error) {
        console.error('Error fetching media details:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
