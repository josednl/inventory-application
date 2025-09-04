import { Router } from 'express';

const indexRouter = Router();

indexRouter.get('/', (req, res) => {
	res.render('welcome');
});
indexRouter.get('/register', (req, res) => {
	res.render('auth/register');
});
indexRouter.get('/login', (req, res) => {
	res.render('auth/login');
});

export default indexRouter;
