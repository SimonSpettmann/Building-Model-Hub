const express = require('express');

const controller = require('../controllers')

const neo4jRouter = require('./neo4jRoutes');
const userRouter = require('./UserRoutes');

const router = express.Router();

router.get('/', controller.get);

router.use('/neo4j', neo4jRouter);
router.use('/users', userRouter);

module.exports = router;
