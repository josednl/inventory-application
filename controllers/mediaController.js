import { getDetailsById } from '../services/omdb.js';
import { upsertUserMediaData } from '../db/models/userListModel.js';
import { getTestMediaDetailsById } from '../utils/getTestMediaById.js';
import { getUserMediaDataAndLists, getOrCreateMediaItem } from '../db/models/userListModel.js';


export const getMediaDetails = async (req, res) => {
    try {
        const imdbID = req.params.imdbID;
        const omdbData = await getDetailsById(imdbID);
        // const omdbData = getTestMediaDetailsById(imdbID);

        if (!omdbData || omdbData.Response === 'False') {
            return res.status(404).json({ error: 'Media not found.' });
        }

        const { userData, userLists } = await getUserMediaDataAndLists(req.user.id, imdbID);
        const combinedData = {
            ...omdbData,
            userData: userData,
            userLists: userLists,
        };

        res.json(combinedData);

    } catch (err) {
        console.error('Error fetching media details:', err);
        res.status(500).json({ error: 'Server error' });
    }
};

export const saveUserMediaData = async (req, res) => {
    try {
        const { imdbID, score, status, notes } = req.body;
        const userId = req.user.id;

        const omdbData = await getDetailsById(imdbID);
        if (!omdbData || omdbData.Response === 'False') {
            return res.status(404).json({ error: 'Media not found.' });
        }
        const mediaItemId = await getOrCreateMediaItem({
            imdbID: omdbData.imdbID,
            title: omdbData.Title,
            plot: omdbData.Plot,
            year: omdbData.Year,
            poster: omdbData.Poster
        });
        const savedData = await upsertUserMediaData(userId, mediaItemId, { score, status, notes });
        res.status(200).json(savedData);
    } catch (err) {
        console.error('Error saving user data:', err);
        res.status(500).json({ error: 'Server error saving data.' });
    }
};
