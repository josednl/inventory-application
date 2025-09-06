import { body, validationResult } from 'express-validator';
import { createUser, findUserByUsername } from '../db/models/userModel.js';

export const validateRegisterForm = [
	body('username')
		.trim()
		.isLength({ min: 3, max: 60 })
		.withMessage('Username must be between 3 and 60 characters.')
		.escape(),
	// body('email')
    //     .isEmail()
    //     .withMessage('Please enter a valid email address.')
    //     .normalizeEmail(),
	body('password')
		.isLength({ min: 8 })
		.withMessage('Password must be at least 8 characters long.'),
	body('cnf_password').custom((value, { req }) => {
		if (value !== req.body.password) {
			throw new Error('Passwords do not match');
		}
		return true;
	}),
];

export const registerUser = async (req, res, next) => {
	const errors = validationResult(req);
	if (!errors.isEmpty()) {
		// const errorMessages = errors.array().map((error) => error.msg);
		return res.status(400).render('auth/register', { error: errors.array()  });
	}

	const { username, password } = req.body;

	try {
		const existingUsername = await findUserByUsername(username);
        if (existingUsername) {
            return res.status(409).render('auth/register', { error: 'Username already taken.' });
        }
		const newUser = await createUser(username, password);
        res.redirect('/login');
	} catch (error) {
		console.error('Registration failed:', error);
		return next(error);
	}
};

// export const loginUser = (req, res) => {
//     res.redirect('/dashboard');
// };

export const logoutUser = (req, res, next) => {
    req.logout((err) => {
        if (err) {
            return next(err);
        }
        res.redirect('/');
    });
};
