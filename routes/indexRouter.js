import { Router } from 'express';
import { redirectIfAuthenticated } from '../middleware/authMiddleware.js';

const indexRouter = Router();

indexRouter.get('/', redirectIfAuthenticated, (req, res) => {
	res.render('welcome');
});

export default indexRouter;
