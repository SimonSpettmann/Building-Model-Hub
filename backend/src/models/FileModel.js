const Node = require('./neo4j/NodeModel');

class File extends Node {
    static node = new Node(null, ["files"], {});

    static async initialize() {
        const records = await Node.getByAttributes(File.node.labels);

        if (!records.length) { await File.node.create(); return; }

        if (records.length && records.length !== 1)
            throw new Error("Not exactly one record");

        File.node.elementId = records[0].elementId;
    }
}

module.exports = File;
