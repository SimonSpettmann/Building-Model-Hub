const Edge = require('../../models/neo4j/EdgeModel');
const neo4jControllerUtil = require('../../utils/neo4j/ControllerUtil');

function edgeFromRequestBody(req) {
    const propertiesUnparsed = req.body.properties;
    const properties = neo4jControllerUtil.parseRequestProperties(propertiesUnparsed);

    return new Edge(
        req.params.elementId,
        req.body.sourceId,
        req.body.targetId,
        req.body.type,
        properties,
    );
}

function edgeFromRequestQuery(req) {
    const propertiesUnparsed = neo4jControllerUtil.getQueryProperties(req);
    const properties = neo4jControllerUtil.parseRequestProperties(propertiesUnparsed);

    return new Edge(
        req.params.elementId,
        req.query.sourceId,
        req.query.targetId,
        req.query.type,
        properties,
    );
}

module.exports.postEdge = async (req, res) => {
    try {
        const requestEdge = edgeFromRequestBody(req);
        const responseEdge = await requestEdge.create();

        res.status(201).json({ success: true, data: responseEdge });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
module.exports.getEdge = async (req, res) => {
    try {
        const requestEdge = edgeFromRequestQuery(req);
        const responseEdge = await Edge.getByElementId(
            requestEdge.elementId
        );

        res.status(200).json({ success: true, data: responseEdge });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
module.exports.getEdges = async (req, res) => {
    try {
        const requestEdge = edgeFromRequestQuery(req);
        const responseEdges = await Edge.getByAttributes(
            requestEdge.sourceId, requestEdge.targetId, requestEdge.type, requestEdge.properties
        );

        res.status(200).json({ success: true, data: responseEdges });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
module.exports.putEdge = async (req, res) => {
    try {
        const requestEdge = edgeFromRequestBody(req);
        const responseEdge = await requestEdge.update();

        res.status(200).json({ success: true, data: responseEdge });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
module.exports.deleteEdge = async (req, res) => {
    try {
        const requestEdge = edgeFromRequestBody(req);
        await requestEdge.delete();

        res.status(204).send();
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
