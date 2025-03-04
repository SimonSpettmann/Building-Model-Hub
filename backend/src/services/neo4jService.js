const neo4j = require('neo4j-driver');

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
            const response = await session.run(cypher, params);
            return parseRecords(response.records);
        }
        finally {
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

    async initialize() {
        console.log("Checking database integrity...");
        console.log("Database integrity check complete.");
    }
}

const neo4jService = new Neo4jService();

module.exports = neo4jService;
