const request = require("supertest");

const config = require('../testsConfig');
const utils = require('../testsUtils');

const Node = require("../../src/models/neo4j/NodeModel");
const Edge = require("../../src/models/neo4j/EdgeModel");

const sourceNode = new Node(null, ["Person"], { name: "Alice" });
const targetNode = new Node(null, ["Person"], { name: "Bob" });

let edge1 = new Edge(null, null, null, "FRIENDS", { since: 2020 });
let edge2 = new Edge(null, null, null, "ENEMIES", { since: 1010 });

function validateResponseBody(res, expected) {
    expect(res.body.success).toBe(true);

    const data = new Edge(
        res.body.data.elementId,
        res.body.data.sourceId,
        res.body.data.targetId,
        res.body.data.type,
        res.body.data.properties,
    );

    expect(data).toStrictEqual(expected);
};

function validateResponseBodyArrayContains(res, expected) {
    expect(res.body.success).toBe(true);

    const data = res.body.data.map(
        edge => new Edge(
            edge.elementId,
            edge.sourceId,
            edge.targetId,
            edge.type,
            edge.properties,
        )
    )

    expect(data).toEqual(
        expect.arrayContaining(expected.map(
            edge => expect.objectContaining(edge)
        ))
    );
};

describe("Edge API Routes", () => {
    beforeAll(async () => {
        testToken = await utils.generateTestToken();

        const createNode = async (node) => {
            const res = await request(config.API_BASE_URL)
                .post(`${config.API_PATH_NEO4J_NODES}`)
                .set('Cookie', `auth_token=${testToken}`)
                .set('Content-Type', 'application/json')
                .send(JSON.stringify(node))
                .expect(201);

            return res.body.data;
        }

        const sourceNodeRes = await createNode(sourceNode);

        sourceNode.elementId = sourceNodeRes.elementId;
        edge1.sourceId = sourceNode.elementId;
        edge2.targetId = sourceNode.elementId;
        
        const targetNodeRes = await createNode(sourceNode);

        targetNode.elementId = targetNodeRes.elementId;
        edge1.targetId = targetNode.elementId;
        edge2.sourceId = targetNode.elementId;
    });

    afterAll(async () => {
        const deleteNode = async (node) => {
            await request(config.API_BASE_URL)
                .delete(`${config.API_PATH_NEO4J_NODES}/${node.elementId}`)
                .set('Cookie', `auth_token=${testToken}`)
                .expect(204);
        }

        await deleteNode(sourceNode); await deleteNode(targetNode);
    });

    test(`POST ${config.API_PATH_NEO4J_EDGES} - Create an Edge`, async () => {
        const createEdge = async (edge) => {
            const res = await request(config.API_BASE_URL)
                .post(config.API_PATH_NEO4J_EDGES)
                .set('Cookie', `auth_token=${testToken}`)
                .set('Content-Type', 'application/json')
                .send(JSON.stringify(edge))
                .expect(201);

            // Initialize elementId after creation
            expect(res.body.success).toBe(true);
            edge.elementId = res.body.data.elementId;

            validateResponseBody(res, edge);
        }

        await createEdge(edge1); await createEdge(edge2);
    });

    test(`GET ${config.API_PATH_NEO4J_EDGES}/:elementId - Retrieve an Edge`, async () => {
        const res = await request(config.API_BASE_URL)
            .get(`${config.API_PATH_NEO4J_EDGES}/${edge1.elementId}`)
            .set('Cookie', `auth_token=${testToken}`)
            .expect(200);

        validateResponseBody(res, edge1);
    });

    test(`GET ${config.API_PATH_NEO4J_EDGES} - Retrieve all Edges`, async () => {
        const res = await request(config.API_BASE_URL)
            .get(`${config.API_PATH_NEO4J_EDGES}`)
            .set('Cookie', `auth_token=${testToken}`)
            .expect(200);

            validateResponseBodyArrayContains(res, [edge1, edge2]);
    });

    test(`GET ${config.API_PATH_NEO4J_EDGES}?type=FRIENDS - Retrieve all Edges by type`, async () => {
        const res = await request(config.API_BASE_URL)
            .get(`${config.API_PATH_NEO4J_EDGES}?type=FRIENDS`)
            .set('Cookie', `auth_token=${testToken}`)
            .expect(200);

        validateResponseBodyArrayContains(res, [edge1]);

        expect(res.body.data.every(
            edge => edge.type === "FRIENDS"
        )).toBe(true);
    });

    test(`GET ${config.API_PATH_NEO4J_EDGES}?since=2020 - Retrieve all Edges by properties`, async () => {
        const res = await request(config.API_BASE_URL)
            .get(`${config.API_PATH_NEO4J_EDGES}?properties.since=2020`)
            .set('Cookie', `auth_token=${testToken}`)
            .expect(200);

        validateResponseBodyArrayContains(res, [edge1]);

        expect(res.body.data.every(
            edge => edge.properties.since === 2020
        )).toBe(true);
    });

    test(`PUT ${config.API_PATH_NEO4J_EDGES}/:elementId - Update an Edge`, async () => {
        edge1.properties = { until: 2022 };

        const res = await request(config.API_BASE_URL)
            .put(`${config.API_PATH_NEO4J_EDGES}/${edge1.elementId}`)
            .set('Cookie', `auth_token=${testToken}`)
            .set('Content-Type', 'application/json')
            .send(JSON.stringify(edge1))
            .expect(200);

        validateResponseBody(res, edge1);
    });

    test(`DELETE ${config.API_PATH_NEO4J_EDGES}/:elementId - Delete an Edge`, async () => {
        const deleteEdge = async (edge) => {
            await request(config.API_BASE_URL)
                .delete(`${config.API_PATH_NEO4J_EDGES}/${edge.elementId}`)
                .set('Cookie', `auth_token=${testToken}`)
                .expect(204);
        }

        await deleteEdge(edge1); await deleteEdge(edge2);
    });
});
