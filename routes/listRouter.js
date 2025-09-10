import express from 'express';
import {
    getUserListHandler
} from '../controllers/userListController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const listRouter = express.Router();

listRouter.use(requireAuth);

listRouter.get('/:id', getUserListHandler);

export default listRouter;
