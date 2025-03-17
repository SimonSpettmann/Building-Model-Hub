const express = require('express');

const neo4jNodeController = require('../controllers/neo4j/NodeController');
const neo4jEdgeController = require('../controllers/neo4j/EdgeController');
const jwtMiddleware = require('../middleware/jwtMiddleware');

const router = express.Router();
router.use(jwtMiddleware);

router.post('/nodes/', neo4jNodeController.postNode);
router.get('/nodes/:elementId', neo4jNodeController.getNode);
router.get('/nodes/', neo4jNodeController.getNodes);
router.put('/nodes/:elementId', neo4jNodeController.putNode);
router.delete('/nodes/:elementId', neo4jNodeController.deleteNode);

router.post('/edges/', neo4jEdgeController.postEdge);
router.get('/edges/:elementId', neo4jEdgeController.getEdge);
router.get('/edges/', neo4jEdgeController.getEdges);
router.put('/edges/:elementId', neo4jEdgeController.putEdge);
router.delete('/edges/:elementId', neo4jEdgeController.deleteEdge);

module.exports = router;
