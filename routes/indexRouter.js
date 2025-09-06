import { Router } from 'express';
import passport from 'passport';
import { logoutUser } from '../controllers/authController.js'; 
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

// indexRouter.get('/login-error', (req, res) => {
//     const error = req.flash('error').map(msg => ({ msg }));
//     res.render('auth/login', { error });
// });

indexRouter.post('/register', validateRegisterForm, redirectIfAuthenticated, registerUser);

// indexRouter.post('/login', passport.authenticate('local', {
//     failureRedirect: '/login-error',
//     failureFlash: true,
// }), loginUser);

indexRouter.post('/login', redirectIfAuthenticated, (req, res, next) => {
    passport.authenticate('local', (err, user, info) => {
        if (err) {
            return next(err);
        }
        if (!user) {
            return res.status(401).render('auth/login', {
                error: [{ msg: info.message || 'Invalid credentials' }],
            });
        }

        req.logIn(user, (err) => {
            if (err) {
                return next(err);
            }
            return res.redirect('/dashboard');
        });
    })(req, res, next);
});

indexRouter.get('/dashboard', requireAuth, (req, res) => {
    res.render('dashboard', { user: req.user });
});

indexRouter.get('/logout', logoutUser);
indexRouter.use((req, res) => {
    res.status(404).render('404');
});

export default indexRouter;
