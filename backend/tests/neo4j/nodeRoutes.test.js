const request = require("supertest");

const config = require("../../src/config/app");
const Node = require("../../src/models/neo4j/NodeModel");

const SCHEME = `http`;
const HOST = `localhost`;
const PORT = `${config.port}`;

const BASE_URL = `${SCHEME}://${HOST}:${PORT}`;
const PATH_NEO4J_NODES = '/neo4j/nodes';

describe("Node API Routes", () => {
    let node1 = new Node(null, ["Person"], { name: "John Doe" });
    let node2 = new Node(null, ["Actor"], { name: "Keanu Reeves" });

    const validateResponseBody = (res, expected) => {
        expect(res.body.success).toBe(true);

        const data = new Node(
            res.body.data.elementId,
            res.body.data.labels,
            res.body.data.properties,
        );

        expect(data).toStrictEqual(expected);
    };

    const validateResponseBodyArray = (res, expected) => {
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

    test(`POST ${PATH_NEO4J_NODES} - Create a Node`, async () => {
        const createNode = async (node) => {
            const res = await request(BASE_URL)
                .post(`${PATH_NEO4J_NODES}`)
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

    test(`GET ${PATH_NEO4J_NODES}/:elementId - Retrieve a Node`, async () => {
        const res = await request(BASE_URL)
            .get(`${PATH_NEO4J_NODES}/${node1.elementId}`)
            .expect(200);

        validateResponseBody(res, node1);
    });

    test(`GET ${PATH_NEO4J_NODES}/ - Retrieve all Nodes`, async () => {
        const res = await request(BASE_URL)
            .get(`${PATH_NEO4J_NODES}/`)
            .expect(200);

        validateResponseBodyArray(res, [node1, node2]);
    });

    test(`GET ${PATH_NEO4J_NODES}?label=Person - Retrieve all Nodes by labels`, async () => {
        const res = await request(BASE_URL)
            .get(`${PATH_NEO4J_NODES}?labels=Person`)
            .expect(200);

        validateResponseBodyArray(res, [node1]);

        expect(res.body.data.every(
            node => node.labels.includes("Person")
        )).toBe(true);
    });

    test(`GET ${PATH_NEO4J_NODES}?name=Keanu Reeves - Retrieve all Nodes by properties`, async () => {
        const res = await request(BASE_URL)
            .get(`${PATH_NEO4J_NODES}?properties.name=Keanu%20Reeves`)
            .expect(200);

        validateResponseBodyArray(res, [node2]);

        expect(res.body.data.every(
            node => node.properties.name === "Keanu Reeves"
        )).toBe(true);
    });

    test(`PUT ${PATH_NEO4J_NODES}/:elementId - Update a Node`, async () => {
        node1.labels = ["Actor"];
        node1.properties = { age: 30 };

        const res = await request(BASE_URL)
            .put(`${PATH_NEO4J_NODES}/${node1.elementId}`)
            .set('Content-Type', 'application/json')
            .send(JSON.stringify(node1))
            .expect(200);

        validateResponseBody(res, node1);
    });

    test(`DELETE ${PATH_NEO4J_NODES}/:elementId - Delete a Node`, async () => {
        const deleteNode = async (node) => {
            await request(BASE_URL)
                .delete(`${PATH_NEO4J_NODES}/${node.elementId}`)
                .expect(204);
        }

        await deleteNode(node1); await deleteNode(node2);
    });
});
