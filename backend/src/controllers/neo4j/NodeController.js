const Node = require('../../models/neo4j/NodeModel');
const neo4jControllerUtil = require('../../utils/neo4j/ControllerUtil');

function nodeFromRequestBody(req) {
    const propertiesUnparsed = req.body.properties;
    const properties = neo4jControllerUtil.parseRequestProperties(propertiesUnparsed);

    return new Node(
        req.params.elementId,
        req.body.labels,
        properties,
    )
}

function nodeFromRequestQuery(req) {
    const labels = neo4jControllerUtil.getQueryLabels(req);
    const propertiesUnparsed = neo4jControllerUtil.getQueryProperties(req);
    const properties = neo4jControllerUtil.parseRequestProperties(propertiesUnparsed);

    return new Node(
        req.params.elementId,
        labels,
        properties,
    )
}

module.exports.postNode = async (req, res) => {
    try {
        const requestNode = nodeFromRequestBody(req);
        const responseNode = await requestNode.create();

        res.status(201).json({ success: true, data: responseNode });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
module.exports.getNode = async (req, res) => {
    try {
        const requestNode = nodeFromRequestQuery(req);
        const responseNode = await Node.getByElementId(
            requestNode.elementId
        );

        res.status(200).json({ success: true, data: responseNode });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
module.exports.getNodes = async (req, res) => {
    try {
        const requestNode = nodeFromRequestQuery(req);
        const responseNodes = await Node.getByAttributes(
            requestNode.labels, requestNode.properties
        );

        res.status(200).json({ success: true, data: responseNodes });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
module.exports.putNode = async (req, res) => {
    try {
        const requestNode = nodeFromRequestBody(req);
        const responseNode = await requestNode.update();

        res.status(200).json({ success: true, data: responseNode });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
module.exports.deleteNode = async (req, res) => {
    try {
        const requestNode = nodeFromRequestBody(req);
        await requestNode.delete();

        res.status(204).send();
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
