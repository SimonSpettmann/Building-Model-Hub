const { v4: uuidv4 } = require('uuid');

const Node = require("../src/models/neo4j/NodeModel");
const Edge = require("../src/models/neo4j/EdgeModel");
const File = require('../src/models/FileModel');
const ProblemDescription = require("../src/models/ProblemDescriptionModel");

const testUtils = require('./testsUtils');

exports.getNode1 = () => {
    return new Node(null, ["Character"], { name: "Thomas A. Anderson" });
}
exports.getNode2 = () => {
    return new Node(null, ["Actor"], { name: "Keanu Reeves" });
}

exports.getEdge1 = () => { 
    return new Edge(null, null, null, "FRIENDS", { since: 2020 });
}
exports.getEdge2 = () => { 
    return new Edge(null, null, null, "ENEMIES", { since: 1010 });
}

exports.getProblemDescription = () => {
    return new ProblemDescription(
        null,
        {
            "key": "value"
        }
    )
};

function getFile(type) {
    const name = uuidv4();
    const content = uuidv4();

    const { fileSize: size, fileSha256: sha256 } =
        testUtils.createTestFile(name, content);

    return new File(null, name, type, size, sha256);
}

exports.getFileBuildingModel = () => {
    return getFile(File.types.buildingModel);
}

exports.getFileFloorplan = () => {
    return getFile(File.types.floorplan);
}

exports.getFileGraphDump = () => {
    return getFile(File.types.graphDump);
}
