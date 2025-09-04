require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');
const passport = require('passport');
const pgSession = require('connect-pg-simple')(session);
const routes = require('./routes/index');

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
