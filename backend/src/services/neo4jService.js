const neo4j = require('neo4j-driver');
const Cypher = require('@neo4j/cypher-builder');

const config = require('../config/neo4j');

function convertValuesNeo4jInt(value) {
    if (neo4j.isInt(value)) {
        return value.toNumber();
    }

    if (Array.isArray(value)) {
        return value.map(convertValuesNeo4jInt);
    }

    if (typeof value === 'object' && value !== null) {
        return Object.fromEntries(
            Object.entries(value).map(
                ([key, val]) => [key, convertValuesNeo4jInt(val)]
            )
        );
    }
    return value;
}

function parseRecord(record) {
    record.keys.forEach((key) => {
        const node = record.get(key);
        const _fieldId = record._fieldLookup[key];

        record._fields[_fieldId] = convertValuesNeo4jInt(node);
    });

    return record;
}

function parseRecords(records) {
    return records.map(record => parseRecord(record));
};

function getQueryDeleteOrphanNodes(root) {
    const nodeRoot = new Cypher.Node();
    let matchNodeRoot = new Cypher.Match(new Cypher.Pattern(
        nodeRoot, { labels: root.labels }
    ));

    const nodeAny = new Cypher.Node();
    let matchNodeAny = new Cypher.Pattern(nodeAny);

    const relationship = new Cypher.Relationship();

    let transitiveRelation = new Cypher.Pattern(nodeRoot).related(relationship, { length: "*" }).to(nodeAny);
    let noTransitiveRelation = Cypher.not(new Cypher.Exists(new Cypher.Match(transitiveRelation)));

    let nodeAnyIsNotNodeRoot = Cypher.not(Cypher.eq(nodeAny, nodeRoot));

    const query = matchNodeRoot.with(nodeRoot).match(matchNodeAny)
        .where(noTransitiveRelation).and().where(nodeAnyIsNotNodeRoot)
        .detachDelete(nodeAny);

    return query;
}

class Neo4jService {
    constructor() {
        this.driver = neo4j.driver(
            `${config.protocol}://${config.url}:${config.port}`,
            neo4j.auth.basic(config.username, config.password)
        );
    }

    async runCypherParams(cypher, params = {}) {
        const session = this.driver.session();
        try {
            const response = await session.writeTransaction(async (tx) => {
                return await tx.run(cypher, params);
            });
            return parseRecords(response.records);
        } finally {
            await session.close();
        }
    }

    async runQuery(query) {
        const { cypher, params } = query.build();
        return (await this.runCypherParams(cypher, params));
    }

    async close() {
        await this.driver.close();
    }

    async initialize(root) {
        console.log("Checking database integrity...");
        await this.runQuery(getQueryDeleteOrphanNodes(root));
        console.log("Database integrity check complete.");
    }
}

const neo4jService = new Neo4jService();

module.exports = neo4jService;
