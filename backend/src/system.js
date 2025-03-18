const Node = require('./models/neo4j/NodeModel');
const Edge = require('./models/neo4j/EdgeModel');
const neo4jService = require('./services/neo4jService');
const User = require('./models/UserModel');
const File = require('./models/FileModel');
const ProblemDescription = require('./models/ProblemDescriptionModel');
const Building = require('./models/BuildingModel');

class System {
    static node = new Node(null, ["root"], {});

    static async initializeSelf() {
        const records = await Node.getByAttributes(System.node.labels);

        if (!records.length)
            { await System.node.create(); return; }

        if (records.length && records.length !== 1)
            throw new Error("not exactly one record");

        System.node.elementId = records[0].elementId;
    }

    static async connectComponent(component) {
        const edges = await System.node.getEdgesOutgoing();

        if (!edges || !edges.some(edge =>
            edge.targetId === component.node.elementId
        )) {
            await System.node.relate(component.node, "COMPONENT", {});
        }
    }

    static async initializeComponent(component) {
        await component.initialize();
        await this.connectComponent(component);
    }

    static async initializeComponents() {
        await this.initializeComponent(User);
        await this.initializeComponent(File);
        await this.initializeComponent(ProblemDescription);
        await this.initializeComponent(Building)
    }

    static async initialize() {
        console.log("Initializing database...");
        await neo4jService.initialize(System.node);

        await System.initializeSelf();
        await System.initializeComponents();

        console.log("System initialization complete.");
    }
}

module.exports = System;
