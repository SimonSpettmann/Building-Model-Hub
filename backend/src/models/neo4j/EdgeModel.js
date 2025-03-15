const Cypher = require('@neo4j/cypher-builder');

const neo4jService = require('../../services/neo4jService');

function fromRecord(record) {
    return new Edge(
        record._fields[0].elementId,
        record._fields[0].startNodeElementId,
        record._fields[0].endNodeElementId,
        record._fields[0].type,
        record._fields[0].properties,
    );
}

function fromRecords(records) {
    if (records.length === 0) return null;
    return records.map(record => fromRecord(record));
}

function firstFromRecords(records) {
    return fromRecords(records)?.[0] || null;
}

class Edge {
    get elementId() { return this._elementId; }
    set elementId(value) { this._elementId = value; }

    get sourceId() { return this._sourceId; }
    set sourceId(value) { this._sourceId = value; }

    get targetId() { return this._targetId; }
    set targetId(value) { this._targetId = value; }

    get type() { return this._type; }
    set type(value) { this._type = value; }

    get properties() { return this._properties; }
    set properties(value) { this._properties = value; }

    constructor(elementId = null, sourceId, targetId, type, properties = {}) {
        this.elementId = elementId;
        this.sourceId = sourceId;
        this.targetId = targetId;
        this.type = type;
        this.properties = properties;
    }

    toJSON() {
        return {
            elementId: this._elementId,
            sourceId: this._sourceId,
            targetId: this._targetId,
            type: this._type,
            properties: this._properties
        };
    }

    static async getByElementId(elementId) {
        const relationship = new Cypher.Relationship();

        const query = new Cypher.Match(new Cypher.Pattern(new Cypher.Node()).related(relationship).to(new Cypher.Node()))
            .where(Cypher.eq(new Cypher.Function("elementId", [relationship]), new Cypher.Param(elementId)))
            .return(relationship);

        const records = await neo4jService.runQuery(query);

        if (!records || records.length === 0) {
            throw new Error("Edge not found");
        }

        return firstFromRecords(records);
    }

    static async getByAttributes(sourceId = null, targetId = null, type = null, properties = {}) {
        const sourceNode = new Cypher.Node();
        const targetNode = new Cypher.Node();
        const relationship = new Cypher.Relationship();

        let query = new Cypher.Match(
            new Cypher.Pattern(sourceNode)
                .related(relationship)
                .to(targetNode)
        );

        let conditions = [];

        if (sourceId) {
            conditions.push(Cypher.eq(new Cypher.Function("elementId", [sourceNode]), new Cypher.Param(sourceId)));
        }
        if (targetId) {
            conditions.push(Cypher.eq(new Cypher.Function("elementId", [targetNode]), new Cypher.Param(targetId)));
        }
        if (type) {
            conditions.push(relationship.hasType(type));
        }
        if (properties && Object.keys(properties).length > 0) {
            Object.entries(properties).forEach(([key, value]) => {
                conditions.push(Cypher.eq(relationship.property(key), new Cypher.Param(value)));
            });
        }

        if (conditions.length > 0) {
            query = query.where(Cypher.and(...conditions));
        }

        query = query.return(relationship);

        const records = await neo4jService.runQuery(query);
        const edges = fromRecords(records);
        return (edges ? edges : []);
    }

    async create() {
        const sourceNode = new Cypher.Node();
        const targetNode = new Cypher.Node();
        const relationship = new Cypher.Relationship();

        const query = new Cypher.Match(new Cypher.Pattern(sourceNode))
            .where(Cypher.eq(new Cypher.Function("elementId", [sourceNode]), new Cypher.Param(this.sourceId)))
            .match(new Cypher.Pattern(targetNode))
            .where(Cypher.eq(new Cypher.Function("elementId", [targetNode]), new Cypher.Param(this.targetId)))
            .create(new Cypher.Pattern(sourceNode).related(relationship, { type: this.type }).to(targetNode))
            .set([
                relationship, new Cypher.Map(
                    Object.fromEntries(
                        Object.entries(this.properties).map(
                            ([key, value]) => [key, new Cypher.Param(value)]
                        )
                    )
                )
            ])
            .return(relationship);

        const records = await neo4jService.runQuery(query);
        const createdEdge = firstFromRecords(records);

        this.elementId = createdEdge.elementId;

        return createdEdge;
    }

    async update() {
        const relationship = new Cypher.Relationship();

        const query = new Cypher.Match(new Cypher.Pattern(new Cypher.Node()).related(relationship).to(new Cypher.Node()))
            .where(Cypher.eq(new Cypher.Function("elementId", [relationship]), new Cypher.Param(this.elementId)))
            .set([relationship, new Cypher.Map()])
            .set([
                relationship, new Cypher.Map(
                    Object.fromEntries(
                        Object.entries(this.properties).map(
                            ([key, value]) => [key, new Cypher.Param(value)]
                        )
                    )
                )
            ])
            .return(relationship);

        const records = await neo4jService.runQuery(query);
        return firstFromRecords(records);
    }

    async delete() {
        const relationship = new Cypher.Relationship();

        const query = new Cypher.Match(new Cypher.Pattern(new Cypher.Node()).related(relationship).to(new Cypher.Node()))
            .where(Cypher.eq(new Cypher.Function("elementId", [relationship]), new Cypher.Param(this.elementId)))
            .delete(relationship);

        await neo4jService.runQuery(query);
    }
}

module.exports = Edge;
