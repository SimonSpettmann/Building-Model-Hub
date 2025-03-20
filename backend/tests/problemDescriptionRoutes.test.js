const request = require('supertest');

const ProblemDescription = require('../src/models/ProblemDescriptionModel');

const config = require('./testsConfig');
const utils = require('./testsUtils');
const examples = require('./testsExamples');

let testToken;
let testProblemDescription;

function validateResponseBody(res, expected) {
    const pd = new ProblemDescription(
        res.body.id,
        res.body.data
    );

    expect(pd).toStrictEqual(expected);
}

function validateResponseBodyArrayContains(res, expected) {
    const pds = res.body.map(
        pd => new ProblemDescription(null, pd.data)
    );

    expect(Array.isArray(pds)).toBe(true);

    expect(pds).toEqual(
        expect.arrayContaining(expected.map(
            pd => expect.objectContaining({ data: pd.data })
        ))
    );
}

describe('Problem Description API Tests', () => {
    beforeAll(async () => {
        testToken = await utils.generateTestToken();
        testProblemDescription = examples.getProblemDescription();
    });

    afterAll(async () => {
        if (testProblemDescription.elementId) {
            try {
                await testProblemDescription.delete();
            } catch (error) {
                console.warn(`Failed to delete test problem description ${testProblemDescription.elementId}`);
            }
        }
    });

    test('Create a new problem description', async () => {
        const res = await request(config.API_BASE_URL)
            .post('/pds')
            .set('Cookie', `auth_token=${testToken}`)
            .set('Accept', 'application/json')
            .send(testProblemDescription.toJSON());

        expect(res.status).toBe(201);

        expect(res.body).toHaveProperty('id');
        testProblemDescription.elementId = res.body.id;

        validateResponseBody(res, testProblemDescription);
    });

    test('Retrieve all problem descriptions', async () => {
        const res = await request(config.API_BASE_URL)
            .get('/pds')
            .set('Cookie', `auth_token=${testToken}`)
            .set('Accept', 'application/json');

        expect(res.status).toBe(200);

        validateResponseBodyArrayContains(
            res, [testProblemDescription]
        );
    });

    test('Retrieve a specific problem description', async () => {
        const res = await request(config.API_BASE_URL)
            .get(`/pds/${testProblemDescription.elementId}`)
            .set('Cookie', `auth_token=${testToken}`)
            .set('Accept', 'application/json');

        expect(res.status).toBe(200);

        validateResponseBody(res, testProblemDescription);
    });


    test('Update a problem description', async () => {
        testProblemDescription.data = { example: "Updated test data" };

        const res = await request(config.API_BASE_URL)
            .put(`/pds/${testProblemDescription.elementId}`)
            .set('Cookie', `auth_token=${testToken}`)
            .set('Accept', 'application/json')
            .send(testProblemDescription.toJSON());

        expect(res.status).toBe(200);

        validateResponseBody(res, testProblemDescription);
    });

    test('Delete a problem description', async () => {
        const res = await request(config.API_BASE_URL)
            .delete(`/pds/${testProblemDescription.elementId}`)
            .set('Cookie', `auth_token=${testToken}`);

        expect(res.status).toBe(204);

        testProblemDescription.elementId = null;
    });
});
