const { Router } = require('express');

const indexRouter = Router();

indexRouter.get('/', (req, res) => {res.render('welcome')});

module.exports = indexRouter;
