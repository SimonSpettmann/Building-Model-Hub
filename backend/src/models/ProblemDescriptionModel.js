const Node = require("./neo4j/NodeModel");

class ProblemDescription extends Node {
    static node = new Node(null, ["pds"], {});

    static async initialize() {
        const records = await Node.getByAttributes(ProblemDescription.node.labels);

        if (!records.length) { await ProblemDescription.node.create(); return; }

        if (records.length && records.length !== 1)
            throw new Error("Not exactly one record");

        ProblemDescription.node.elementId = records[0].elementId;
    }
}

module.exports = ProblemDescription;
