import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import session from 'express-session';
import passport from 'passport';
import connectPgSimple from 'connect-pg-simple';
import './config/passport.js';
import { injectUserLists } from './middleware/listMiddleware.js';
import routes from './routes/index.js';
import pool from './db/pool.js';
import flash from 'connect-flash';

const pgSession = connectPgSimple(session);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

//Load environment variables
dotenv.config();

//Server Initialization
const app = express();

//View engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

//Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
	store: new pgSession({
		pool: pool,
		tableName: 'user_sessions',
		createTableIfMissing: true,
	}),
	secret: process.env.SESSION_SECRET,
	resave: false,
	saveUninitialized: false,
	cookie: { maxAge: 30 * 24 * 60 *60 * 1000}
}));
app.use(flash());
app.use((req, res, next) => {
  res.locals.messages = {
    success: req.flash('success'),
    error: req.flash('error'),
  };
  next();
});

app.use(passport.initialize());
app.use(passport.session());

app.use((req, res, next) => {
	res.locals.user = req.user || null;
	next();
});
app.use(injectUserLists);

//Routes
app.use('/', routes.indexRouter);
app.use('/', routes.authRouter);
app.use('/dashboard', routes.dashboardRouter);
app.use('/profile', routes.userRouter);
app.use('/lists', routes.listRouter);
app.use('/api', routes.apiRouter);

app.use((req, res) => {
    res.status(404).render('404');
});

//Error handling middleware
app.use((err, req, res, next) => {
	console.log(err.message);
	res.status(500).send('Something broke!');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, (error) => {
	if (error) {
		throw error;
	}
	console.log(`App listening on port ${PORT}`);
});
