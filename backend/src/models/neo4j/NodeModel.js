const Cypher = require('@neo4j/cypher-builder');

const neo4jService = require('../../services/neo4jService');
const Edge = require('./EdgeModel');

class Node {
    constructor(elementId = null, labels = [], properties = {}) {
        this.elementId = elementId;
        this.labels = labels;
        this.properties = properties;
    }

    static fromRecord(record) {
        return new Node(
            record._fields[0].elementId,
            record._fields[0].labels,
            record._fields[0].properties,
        );
    }

    static fromRecords(records) {
        if (records.length === 0) return null;
        return records.map(record => Node.fromRecord(record));
    }

    static firstFromRecords(records) {
        return Node.fromRecords(records)?.[0] || null;
    }

    static async getByElementId(elementId) {
        const node = new Cypher.Node();

        const query = new Cypher.Match(new Cypher.Pattern(node))
            .where(Cypher.eq(new Cypher.Function("elementId", [node]), new Cypher.Param(elementId)))
            .return(node);

        const records = await neo4jService.runQuery(query);

        if (!records || records.length === 0) {
            throw new Error("Node not found");
        }

        return Node.firstFromRecords(records);
    }

    static async getByAttributes(labels, properties) {
        const node = new Cypher.Node();

        const query = new Cypher.Match(new Cypher.Pattern(node, { labels: labels || [] }));

        if (properties && Object.keys(properties).length > 0) {
            Object.entries(properties).forEach(([key, value]) => {
                query.where(Cypher.eq(node.property(key), new Cypher.Param(value)));
            });
        }

        query.return(node);

        const records = await neo4jService.runQuery(query);
        const nodes = Node.fromRecords(records);
        return (nodes ? nodes : []);
    }

    async create() {
        const node = new Cypher.Node();

        const query = new Cypher.Create(
            new Cypher.Pattern(node, { labels: this.labels })
        ).set([
            node, new Cypher.Map(
                Object.fromEntries(
                    Object.entries(this.properties).map(([key, value]) => [key, new Cypher.Param(value)])
                )
            )
        ]).return(node);

        const records = await neo4jService.runQuery(query);
        const createdNode = Node.firstFromRecords(records);

        this.elementId = createdNode.elementId;

        return createdNode;
    }

    async update() {
        const node = new Cypher.Node();

        let query = new Cypher.Match(new Cypher.Pattern(node))
            .where(Cypher.eq(new Cypher.Function("elementId", [node]), new Cypher.Param(this.elementId)));

        if (this.labels.length > 0) {
            query = query.remove(node.label(new Cypher.Function("labels", [node])))
                .set(node.label(...this.labels));
        }

        query.set([
            node, new Cypher.Map(Object.fromEntries(
                Object.entries(this.properties).map(([key, value]) => [key, new Cypher.Param(value)])
            ))
        ]).return(node);

        const records = await neo4jService.runQuery(query);
        return Node.firstFromRecords(records);
    }

    async delete() {
        const node = new Cypher.Node();

        const query = new Cypher.Match(new Cypher.Pattern(node))
            .where(Cypher.eq(new Cypher.Function("elementId", [node]), new Cypher.Param(this.elementId)))
            .detachDelete(node);

        await neo4jService.runQuery(query);
    }

    async relate(targetNode, type, properties = {}) {
        const edge = new Edge(null, this.elementId, targetNode.elementId, type, properties);
        await edge.create();
    }

    async unrelate(targetNode, type) {
        const edge = (await Edge.getByAttributes(this.elementId, targetNode.elementId, type))[0];
        await edge.delete();
    }

    async getEdgesIncoming() {
        return await Edge.getByAttributes(null, this.elementId, null, null);
    }

    async getEdgesOutgoing() {
        return await Edge.getByAttributes(this.elementId, null, null, null);
    }
}

module.exports = Node;
