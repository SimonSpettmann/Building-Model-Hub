// edgeRoutes.test.js

const request = require("supertest");

const config = require("../../src/config/app");
const Node = require("../../src/models/neo4j/NodeModel");
const Edge = require("../../src/models/neo4j/EdgeModel");

const SCHEME = `http`;
const HOST = `localhost`;
const PORT = `${config.port}`;

const BASE_URL = `${SCHEME}://${HOST}:${PORT}`;
const PATH_NEO4J_EDGES = '/neo4j/edges';
const PATH_NEO4J_NODES = '/neo4j/nodes';

describe("Edge API Routes", () => {
    const sourceNode = new Node(null, ["Person"], { name: "Alice" });
    const targetNode = new Node(null, ["Person"], { name: "Bob" });

    let edge1 = new Edge(null, null, null, "FRIENDS", { since: 2020 });
    let edge2 = new Edge(null, null, null, "ENEMIES", { since: 1010 });

    const validateResponseBody = (res, expected) => {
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

    const validateResponseBodyArray = (res, expected) => {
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

    beforeAll(async () => {
        const sourceRes = await request(BASE_URL)
            .post(PATH_NEO4J_NODES)
            .set('Content-Type', 'application/json')
            .send(JSON.stringify(sourceNode));

        sourceNode.elementId = sourceRes.body.data.elementId;
        edge1.sourceId = sourceNode.elementId;
        edge2.targetId = sourceNode.elementId;

        const targetRes = await request(BASE_URL)
            .post(PATH_NEO4J_NODES)
            .set('Content-Type', 'application/json')
            .send(JSON.stringify(targetNode));

        targetNode.elementId = targetRes.body.data.elementId;
        edge1.targetId = targetNode.elementId;
        edge2.sourceId = targetNode.elementId;
    });

    afterAll(async () => {
        await request(BASE_URL)
            .delete(`${PATH_NEO4J_NODES}/${sourceNode.elementId}`)
            .expect(204);

        await request(BASE_URL)
            .delete(`${PATH_NEO4J_NODES}/${targetNode.elementId}`)
            .expect(204);
    });

    test(`POST ${PATH_NEO4J_EDGES} - Create an Edge`, async () => {
        const createEdge = async (edge) => {
            const res = await request(BASE_URL)
                .post(PATH_NEO4J_EDGES)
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

    test(`GET ${PATH_NEO4J_EDGES}/:elementId - Retrieve an Edge`, async () => {
        const res = await request(BASE_URL)
            .get(`${PATH_NEO4J_EDGES}/${edge1.elementId}`)
            .expect(200);

        validateResponseBody(res, edge1);
    });

    test(`GET ${PATH_NEO4J_EDGES} - Retrieve all Edges`, async () => {
        const res = await request(BASE_URL)
            .get(`${PATH_NEO4J_EDGES}`)
            .expect(200);

            validateResponseBodyArray(res, [edge1, edge2]);
    });

    test(`GET ${PATH_NEO4J_EDGES}?type=FRIENDS - Retrieve all Edges by type`, async () => {
        const res = await request(BASE_URL)
            .get(`${PATH_NEO4J_EDGES}?type=FRIENDS`)
            .expect(200);

        validateResponseBodyArray(res, [edge1]);

        expect(res.body.data.every(
            edge => edge.type === "FRIENDS"
        )).toBe(true);
    });

    test(`GET ${PATH_NEO4J_EDGES}?since=2020 - Retrieve all Edges by properties`, async () => {
        const res = await request(BASE_URL)
            .get(`${PATH_NEO4J_EDGES}?properties.since=2020`)
            .expect(200);

        validateResponseBodyArray(res, [edge1]);

        expect(res.body.data.every(
            edge => edge.properties.since === 2020
        )).toBe(true);
    });

    test(`PUT ${PATH_NEO4J_EDGES}/:elementId - Update an Edge`, async () => {
        edge1.properties = { until: 2022 };

        const res = await request(BASE_URL)
            .put(`${PATH_NEO4J_EDGES}/${edge1.elementId}`)
            .set('Content-Type', 'application/json')
            .send(JSON.stringify(edge1))
            .expect(200);

        validateResponseBody(res, edge1);
    });

    test(`DELETE ${PATH_NEO4J_EDGES}/:elementId - Delete an Edge`, async () => {
        const deleteEdge = async (edge) => {
            await request(BASE_URL)
                .delete(`${PATH_NEO4J_EDGES}/${edge.elementId}`)
                .expect(204);
        }

        await deleteEdge(edge1); await deleteEdge(edge2);
    });
});
