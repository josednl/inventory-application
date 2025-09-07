import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import bcrypt from 'bcryptjs';
import { findUserByUsername, findUserById } from '../db/models/userModel.js';

passport.use(
	new LocalStrategy(async (username, password, done) => {
		try {
			const user = await findUserByUsername(username);
			if (!user) {
				return done(null, false, { message: 'The username does not exist.' });
			}

			const match = await bcrypt.compare(password, user.password_hash);
			if (!match) {
				return done(null, false, { message: 'Incorrect password.' });
			}

			return done(null, user);
		} catch (err) {
			return done(err);
		}
	})
);

passport.serializeUser((user, done) => {
	done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
	try {
		const user = await findUserById(id);
		if (!user) {
			return done(null, false);
		}
		done(null, user);
	} catch (error) {
		done(err);
	}
});

export default passport;
