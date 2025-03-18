const express = require('express');

const controller = require('../controllers');

const neo4jRouter = require('./neo4jRoutes');
const userRouter = require('./UserRoutes');
const fileRouter = require('./FileRoutes');
const problemDescriptionRouter = require('./ProblemDescriptionRoutes');
const buildingRouter = require('./BuildingRoutes');

const router = express.Router();

router.get('/', controller.get);

router.use('/neo4j', neo4jRouter);
router.use('/users', userRouter);
router.use('/files', fileRouter);
router.use('/pds', problemDescriptionRouter);
router.use('/buildings', buildingRouter);

module.exports = router;
