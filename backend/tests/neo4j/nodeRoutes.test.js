const request = require("supertest");

const config = require('../testsConfig');
const utils = require('../testsUtils');

const Node = require("../../src/models/neo4j/NodeModel");

const examples = require('../testsExamples');

let testToken;

let node1, node2;

function validateResponseBody(res, expected) {
    expect(res.body.success).toBe(true);

    const data = new Node(
        res.body.data.elementId,
        res.body.data.labels,
        res.body.data.properties,
    );

    expect(data).toStrictEqual(expected);
};

function validateResponseBodyArrayContains(res, expected) {
    expect(res.body.success).toBe(true);

    const data = res.body.data.map(
        node => new Node(
            node.elementId,
            node.labels,
            node.properties,
        )
    );

    expect(Array.isArray(data)).toBe(true);

    expect(data).toEqual(
        expect.arrayContaining(expected.map(
            node => expect.objectContaining(node)
        ))
    );
};

describe("Node API Routes", () => {
    beforeAll(async () => {
        testToken = await utils.generateTestToken();

        node1 = examples.getNode1();
        node2 = examples.getNode2();
    });

    test(`POST ${config.API_PATH_NEO4J_NODES} - Create a Node`, async () => {
        const createNode = async (node) => {
            const res = await request(config.API_BASE_URL)
                .post(`${config.API_PATH_NEO4J_NODES}`)
                .set('Cookie', `auth_token=${testToken}`)
                .set('Content-Type', 'application/json')
                .send(JSON.stringify(node))
                .expect(201);

            // Initialize elementId after creation
            const data1 = res.body.data;
            expect(data1).toHaveProperty("elementId");
            node.elementId = data1.elementId;

            validateResponseBody(res, node);
        }

        await createNode(node1); await createNode(node2);
    });

    test(`GET ${config.API_PATH_NEO4J_NODES}/:elementId - Retrieve a Node`, async () => {
        const res = await request(config.API_BASE_URL)
            .get(`${config.API_PATH_NEO4J_NODES}/${node1.elementId}`)
            .set('Cookie', `auth_token=${testToken}`)
            .expect(200);

        validateResponseBody(res, node1);
    });

    test(`GET ${config.API_PATH_NEO4J_NODES}/ - Retrieve all Nodes`, async () => {
        const res = await request(config.API_BASE_URL)
            .get(`${config.API_PATH_NEO4J_NODES}/`)
            .set('Cookie', `auth_token=${testToken}`)
            .expect(200);

        validateResponseBodyArrayContains(res, [node1, node2]);
    });

    test(`GET ${config.API_PATH_NEO4J_NODES}?label=Character - Retrieve all Nodes by labels`, async () => {
        const res = await request(config.API_BASE_URL)
            .get(`${config.API_PATH_NEO4J_NODES}?labels=Character`)
            .set('Cookie', `auth_token=${testToken}`)
            .expect(200);

        validateResponseBodyArrayContains(res, [node1]);

        expect(res.body.data.every(
            node => node.labels.includes("Character")
        )).toBe(true);
    });

    test(`GET ${config.API_PATH_NEO4J_NODES}?name=Keanu Reeves - Retrieve all Nodes by properties`, async () => {
        const res = await request(config.API_BASE_URL)
            .get(`${config.API_PATH_NEO4J_NODES}?properties.name=Keanu%20Reeves`)
            .set('Cookie', `auth_token=${testToken}`)
            .expect(200);

        validateResponseBodyArrayContains(res, [node2]);

        expect(res.body.data.every(
            node => node.properties.name === "Keanu Reeves"
        )).toBe(true);
    });

    test(`PUT ${config.API_PATH_NEO4J_NODES}/:elementId - Update a Node`, async () => {
        node1.labels = ["Actor"];
        node1.properties = { age: 30 };

        const res = await request(config.API_BASE_URL)
            .put(`${config.API_PATH_NEO4J_NODES}/${node1.elementId}`)
            .set('Cookie', `auth_token=${testToken}`)
            .set('Content-Type', 'application/json')
            .send(JSON.stringify(node1))
            .expect(200);

        validateResponseBody(res, node1);
    });

    test(`DELETE ${config.API_PATH_NEO4J_NODES}/:elementId - Delete a Node`, async () => {
        const deleteNode = async (node) => {
            await request(config.API_BASE_URL)
                .delete(`${config.API_PATH_NEO4J_NODES}/${node.elementId}`)
                .set('Cookie', `auth_token=${testToken}`)
                .expect(204);
        }

        await deleteNode(node1); await deleteNode(node2);
    });
});
