const Node = require("./neo4j/NodeModel");

class User extends Node {
    static node = new Node(null, ["users"], {});

    static async initialize() {
        const records = await Node.getByAttributes(User.node.labels);

        if (!records.length)
            { await User.node.create(); return; }

        if (records.length && records.length !== 1)
            throw new Error("Not exactly one record");

        User.node.elementId = records[0].elementId;
    }
}

module.exports = User;
