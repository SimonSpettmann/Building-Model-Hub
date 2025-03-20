const request = require('supertest');

const File = require('../src/models/FileModel');
const fileUtils = require('../src/utils/FileUtils');

const config = require('./testsConfig');
const utils = require('./testsUtils');

let testToken;

let file;

function validateResponseBody(res, expected) {
    const data = new File(
        res.body.id,
        res.body.name,
        res.body.type,
        res.body.size,
        res.body.sha256,
    );

    expect(data).toStrictEqual(expected);
};

describe('File API Tests', () => {
    beforeAll(async () => {
        testToken = await utils.generateTestToken();

        const fileName = 'testFile.txt';
        const fileContent = 'This is a test file.';

        const { fileSize: size, fileSha256: sha256 } =
            utils.createTestFile(fileName, fileContent);

        file = new File(null, fileName, '3dModel', size, sha256);
    });

    afterAll(async () => {
        utils.deleteTestFile(file.name);

        if (file.elementId) {
            try {
                const File = require('../src/models/FileModel');
                await File.deleteById(file.elementId);
            } catch (error) {
                console.warn(`Failed to delete file ${file.elementId} from Neo4j.`);
            }
        }
    });

    test('Upload a file', async () => {
        const res = await request(config.API_BASE_URL)
            .post(config.API_PATH_FILES)
            .set('Cookie', `auth_token=${testToken}`)
            .attach('file', utils.getTestFile(file.name))
            .field('type', file.type);

        expect(res.status).toBe(201);

        expect(res.body).toHaveProperty('id');
        file.elementId = res.body.id;

        validateResponseBody(res, file);
    });

    test('Retrieve file metadata', async () => {
        const res = await request(config.API_BASE_URL)
            .get(`${config.API_PATH_FILES}/${file.elementId}`)
            .set('Cookie', `auth_token=${testToken}`);

        expect(res.status).toBe(200);
        validateResponseBody(res, file);
    });

    test('Download a file and verify integrity', async () => {
        const res = await request(config.API_BASE_URL)
            .get(`${config.API_PATH_FILES}/download/${file.elementId}`)
            .set('Cookie', `auth_token=${testToken}`)
            .buffer(true)
            .parse((res, cb) => {
                let data = [];
                res.on('data', chunk => data.push(chunk));
                res.on('end', () => cb(null, Buffer.concat(data)));
            });

        expect(res.status).toBe(200);

        const downloadHash = fileUtils.computeHash(res.body);
        expect(downloadHash).toBe(file.sha256);
    });

    test('Delete a file', async () => {
        const res = await request(config.API_BASE_URL)
            .delete(`${config.API_PATH_FILES}/${file.elementId}`)
            .set('Cookie', `auth_token=${testToken}`);

        expect(res.status).toBe(204);
        file.elementId = null;
    });
});
