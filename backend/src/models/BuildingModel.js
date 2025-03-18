const Node = require('./neo4j/NodeModel');

class Building extends Node {
    static node = new Node(null, ["buildings"], {});

    static async initialize() {
        const records = await Node.getByAttributes(Building.node.labels);

        if (!records.length) { await Building.node.create(); return; }

        if (records.length && records.length !== 1) {
            throw new Error("Not exactly one record");
        }

        Building.node.elementId = records[0].elementId;
    }
}

module.exports = Building;
