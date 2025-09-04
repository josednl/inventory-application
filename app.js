import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import session from 'express-session';
import passport from 'passport';
import connectPgSimple from 'connect-pg-simple';
import routes from './routes/index.js';

// const pgSession = connectPgSimple(session);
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
app.use(express.static(path.join(__dirname, 'public/styles')));

//Routes
app.use('/', routes.indexRouter);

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
