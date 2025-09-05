import { Router } from 'express';
import passport from 'passport';
import { loginUser, logoutUser } from '../controllers/authController.js'; 
import { registerUser, validateRegisterForm } from '../controllers/authController.js';
import { redirectIfAuthenticated, requireAuth } from '../middleware/authMiddleware.js';

const indexRouter = Router();

indexRouter.get('/', redirectIfAuthenticated, (req, res) => {
	res.render('welcome');
});

indexRouter.get('/register', redirectIfAuthenticated, (req, res) => {
	res.render('auth/register');
});

indexRouter.get('/login', redirectIfAuthenticated, (req, res) => {
    res.render('auth/login');
});

indexRouter.post('/register', validateRegisterForm, redirectIfAuthenticated, registerUser);

indexRouter.post('/login', passport.authenticate('local', {
    failureRedirect: '/login',
    failureFlash: true,
}), loginUser);

indexRouter.get('/dashboard', requireAuth, (req, res) => {
    res.render('dashboard', { user: req.user });
});

indexRouter.get('/logout', logoutUser);
indexRouter.use((req, res) => {
    res.status(404).render('404');
});

export default indexRouter;
