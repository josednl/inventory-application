import { Router } from 'express';
import passport from 'passport';
import { logoutUser } from '../controllers/authController.js'; 
import { registerUser, validateRegisterForm, loginUser } from '../controllers/authController.js';
import { redirectIfAuthenticated, requireAuth } from '../middleware/authMiddleware.js';
import { getDashboard, getSearchResults } from '../controllers/dashboardController.js';
import { getMediaDetails } from '../controllers/mediaController.js';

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

indexRouter.post('/register', redirectIfAuthenticated, validateRegisterForm, registerUser);

indexRouter.post('/login', passport.authenticate('local', {
    failureRedirect: '/login',
    failureFlash: true,
}), loginUser);

// indexRouter.post('/login', redirectIfAuthenticated, (req, res, next) => {
//     passport.authenticate('local', (err, user, info) => {
//         if (err) {
//             return next(err);
//         }
//         if (!user) {
//             return res.status(401).render('auth/login', {
//                 error: [{ msg: info.message || 'Invalid credentials' }],
//             });
//         }

//         req.logIn(user, (err) => {
//             if (err) {
//                 return next(err);
//             }
//             return res.redirect('/dashboard');
//         });
//     })(req, res, next);
// });

indexRouter.get('/dashboard', requireAuth, getDashboard);
indexRouter.get('/search', getSearchResults);
indexRouter.get('/api/media/:imdbID', getMediaDetails);

indexRouter.get('/logout', logoutUser);

export default indexRouter;
