const request = require("supertest");

const config = require('./testsConfig');

let data = {
    message: 'Hello, World!',
};

function validateResponseBody(res, expected) {
    expect(res.body).toStrictEqual(expected);
};

describe("Root API Routes", () => {
    test(`GET ${config.API_PATH_ROOT}`, async () => {
        const res = await request(config.API_BASE_URL)
            .get(`${config.API_PATH_ROOT}`)
            .expect(200);

        validateResponseBody(res, data);
    });
});
