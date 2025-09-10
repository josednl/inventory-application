import { Router } from 'express';
import passport from 'passport';
import { logoutUser, registerUser, validateRegisterForm, loginUser } from '../controllers/authController.js';
import { redirectIfAuthenticated, requireAuth } from '../middleware/authMiddleware.js';

const authRouter = Router();

authRouter.get('/register', redirectIfAuthenticated, (req, res) => res.render('auth/register'));
authRouter.post('/register', redirectIfAuthenticated, validateRegisterForm, registerUser);
authRouter.get('/login', redirectIfAuthenticated, (req, res) => res.render('auth/login'));
authRouter.post('/login', passport.authenticate('local', { failureRedirect: '/login', failureFlash: true }), loginUser);
authRouter.get('/logout', logoutUser);

export default authRouter;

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