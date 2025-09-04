import { Router } from 'express';
import { registerUser, validateRegisterForm } from '../controllers/authController.js';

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
indexRouter.post('/register', validateRegisterForm, registerUser);
indexRouter.use((req, res) => {
    res.status(404).render('404');
});

export default indexRouter;
