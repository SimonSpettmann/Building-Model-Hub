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

    get data() { return JSON.parse(this.properties.data); }

    constructor(elementId = null, data) {
        const dataAsString = JSON.stringify(data);
        super(elementId, ["pd"], { data: dataAsString });
    }

    toJSON() {
        return {
            id: this.elementId,
            data: this.data
        };
    }

    static instantiate(elementId, labels, properties) {
        const problemDescription = new ProblemDescription(null);

        problemDescription.elementId = elementId;
        problemDescription.labels = labels;
        problemDescription.properties = properties;

        return problemDescription;
    }

    static async getByElementId(elementId) {
        const node = await super.getByElementId(elementId);

        return ProblemDescription.instantiate(
            node.elementId,
            node.labels,
            node.properties
        );
    }

    static async getByAttributes(labels, properties) {
        const nodes = await super.getByAttributes(labels, properties);

        return nodes.map(node =>
            ProblemDescription.instantiate(
                node.elementId,
                node.labels,
                node.properties
            )
        );
    }

    async create() {
        await super.create();
        ProblemDescription.node.relate(this, "PD");
        await ProblemDescription.node.update();
    }
}

module.exports = ProblemDescription;
