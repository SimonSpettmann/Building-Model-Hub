const Node = require('./neo4j/NodeModel');

class File extends Node {
    static node = new Node(null, ["files"], {});

    static types = {
            buildingModel: "buildingModel",
            floorplan: "floorplan",
            graphDump: "graphDump",
    };

    static async initialize() {
        const records = await Node.getByAttributes(File.node.labels);

        if (!records.length) { await File.node.create(); return; }

        if (records.length && records.length !== 1)
            throw new Error("Not exactly one record");

        File.node.elementId = records[0].elementId;
    }

    get name() { return this.properties.name; }
    get type() { return this.properties.type; }
    get size() { return this.properties.size; }
    get sha256() { return this.properties.sha256; }

    constructor(elementId = null, name, type, size, sha256) {
        super(elementId, ["file"], { name, type, size, sha256 });
    }

    toJSON() {
        return {
            id: this.elementId,
            name: this.properties.name,
            type: this.properties.type,
            size: this.properties.size,
            sha256: this.properties.sha256,
        };
    }

    static instantiate(elementId, labels, properties) {
        const file = new File(null);

        file.elementId = elementId;
        file.labels = labels;
        file.properties = properties;

        return file;
    }

    static async getByElementId(elementId) {
        const node = await super.getByElementId(elementId);

        return File.instantiate(
            node.elementId,
            node.labels,
            node.properties,
        );
    }

    static async getByAttributes(labels, properties) {
        const nodes = await super.getByAttributes(labels, properties);

        return nodes.map(node => 
            File.instantiate(
                node.elementId,
                node.labels,
                node.properties,
            )
        );
    }

    async create() {
        await super.create();
        await File.node.relate(this, "FILE");
    }
}

module.exports = File;
