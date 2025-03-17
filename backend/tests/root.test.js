const request = require("supertest");

const config = require("../src/config/app");

const SCHEME = `http`;
const HOST = `localhost`;
const PORT = `${config.port}`;

const BASE_URL = `${SCHEME}://${HOST}:${PORT}`;
const PATH_ROOT = '/';

let data = {
    message: 'Hello, World!',
};

function validateResponseBody(res, expected) {
    expect(res.body).toStrictEqual(expected);
};

describe("Root API Routes", () => {
    test(`GET ${PATH_ROOT}`, async () => {
        const res = await request(BASE_URL)
            .get(`${PATH_ROOT}`)
            .expect(200);

        validateResponseBody(res, data);
    });
});
