import { Router } from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { getDashboard, getSearchResults } from '../controllers/dashboardController.js';

const dashboardRouter = Router();

dashboardRouter.get('/', requireAuth, getDashboard);
dashboardRouter.get('/search', requireAuth, getSearchResults);

export default dashboardRouter;
