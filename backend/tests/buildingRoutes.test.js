const request = require('supertest');

const Building = require('../src/models/BuildingModel');
const Edge = require('../src/models/neo4j/EdgeModel');
const File = require('../src/models/FileModel');
const ProblemDescription = require('../src/models/ProblemDescriptionModel');

const config = require('./testsConfig');
const testUtils = require('./testsUtils');
const testsExamples = require('./testsExamples');

let testToken;

let testBuilding;
let testBuildingPd;
let testBuildingFiles;

async function createProblemDescription(pd) {
    const res = await request(config.API_BASE_URL)
        .post('/pds')
        .set('Cookie', `auth_token=${testToken}`)
        .set('Accept', 'application/json')
        .send(pd.toJSON());

    expect(res.status).toBe(201);
    pd.elementId = res.body.id;
}

async function deleteProblemDescription(pd) {
    const res = await request(config.API_BASE_URL)
        .delete(`/pds/${pd.elementId}`)
        .set('Cookie', `auth_token=${testToken}`);

    expect(res.status).toBe(204);

    pd.elementId = null;
}

async function createFile(file) {
    const res = await request(config.API_BASE_URL)
        .post(config.API_PATH_FILES)
        .set('Cookie', `auth_token=${testToken}`)
        .attach('file', testUtils.getTestFile(file.name))
        .field('type', file.type);

    expect(res.status).toBe(201);
    file.elementId = res.body.id;
}

async function deleteFile(file) {
    const res = await request(config.API_BASE_URL)
        .delete(`${config.API_PATH_FILES}/${file.elementId}`)
        .set('Cookie', `auth_token=${testToken}`);

    expect(res.status).toBe(204);
    file.elementId = null;
}

async function getPdFromBuilding(id) {
    const res = await request(config.API_BASE_URL)
        .get(`/pds/${id}`)
        .set('Cookie', `auth_token=${testToken}`)
        .set('Accept', 'application/json');

    return new ProblemDescription(
        res.body.id,
        res.body.data
    );
}

async function getFilesFromBuilding(ids) {
    return await Promise.all(ids.map(async id => {
        const res = await request(config.API_BASE_URL)
            .get(`/files/${id}`)
            .set('Cookie', `auth_token=${testToken}`)
            .set('Accept', 'application/json');

        return new File(res.body.id, res.body.name, res.body.type,
            res.body.size, res.body.sha256);
    }))
}

async function getBuildingFromResponse(res) {
    const bId = res.body.id;
    const bName = res.body.name;
    const bLocation = res.body.location;

    const pdId = res.body.problemDescription;
    const fileIds = res.body.files;

    const pd = pdId ? await getPdFromBuilding(pdId) : null;
    const files = (fileIds.length > 0) ? await getFilesFromBuilding(fileIds) : null

    return new Building(bId, bName, bLocation, pd, files);
}

async function getBuildingsFromResponse(res) {
    return await Promise.all(res.body.map(async building => {
        const bId = building.id;
        const bName = building.name;
        const bLocation = building.location;

        const pdId = building.problemDescription;
        const fileIds = building.files;

        const pd = pdId ? await getPdFromBuilding(pdId) : null;
        const files = (fileIds.length > 0) ? await getFilesFromBuilding(fileIds) : []

        return new Building(bId, bName, bLocation, pd, files);
    }));
}

async function validateBuildingRelationships(building) {
    const res = await request(config.API_BASE_URL)
        .get(`/neo4j/edges/?sourceId=${building.elementId}`)
        .set('Cookie', `auth_token=${testToken}`)
        .set('Accept', 'application/json');

    const edgesOutgoingExisting = res.body.data.map(
        e => new Edge(e.elementId, e.sourceId, e.targetId, e.type, e.properties)
    );

    const edgesOutgoingExpected = [];

    if (building.problemDescription) {
        const params = [
            `sourceId=${building.elementId}`,
            `targetId=${building.problemDescription.elementId}`,
            `type=${Building.relationships.problemDescriptions}`
        ]

        const res = await request(config.API_BASE_URL)
            .get(`/neo4j/edges/?${params.join('&')}`)
            .set('Cookie', `auth_token=${testToken}`)
            .set('Accept', 'application/json');

        expect(res.body.data.length).toBe(1);
        const edgeData = res.body.data[0];

        edgesOutgoingExpected.push(new Edge(
            edgeData.elementId, edgeData.sourceId, edgeData.targetId,
            edgeData.type, edgeData.properties
        ));
    }

    for (const file of building.files) {
        const params = [
            `sourceId=${building.elementId}`,
            `targetId=${file.elementId}`,
            `type=${Building.relationships.files}`
        ]

        const res = await request(config.API_BASE_URL)
            .get(`/neo4j/edges/?${params.join('&')}`)
            .set('Cookie', `auth_token=${testToken}`)
            .set('Accept', 'application/json');

        expect(res.body.data.length).toBe(1);
        const edgeData = res.body.data[0];

        edgesOutgoingExpected.push(new Edge(
            edgeData.elementId, edgeData.sourceId, edgeData.targetId,
            edgeData.type, edgeData.properties
        ));
    }

    const edgesSortingByIds = (a, b) => {
        return a.elementId.localeCompare(b.elementId)
    }

    edgesOutgoingExisting.sort(edgesSortingByIds);
    edgesOutgoingExpected.sort(edgesSortingByIds);

    expect(edgesOutgoingExisting).toStrictEqual(edgesOutgoingExpected);
}

async function validateBuilding(building, expected) {
    expect(building.toJSON()).toStrictEqual(expected.toJSON());
    await validateBuildingRelationships(building);
}

async function validateBuildings(buildings, expected) {
    expect(buildings.map(b => b.toJSON())).toEqual(
        expect.arrayContaining([...expected].map(b => b.toJSON()))
    );

    for (const building of buildings) {
        await validateBuildingRelationships(building);
    }
}

describe('Building API Tests', () => {
    beforeAll(async () => {
        testToken = await testUtils.generateTestToken();

        testBuildingPd = testsExamples.getProblemDescription();
        await createProblemDescription(testBuildingPd);

        testBuildingFiles = [
            testsExamples.getFileBuildingModel(),
            testsExamples.getFileFloorplan(),
            testsExamples.getFileGraphDump(),
        ];

        for (const file of testBuildingFiles) {
            await createFile(file);
        }

        testBuilding = new Building(
            null, "Test Building", "Test Location",
            testBuildingPd, testBuildingFiles
        );
    });

    afterAll(async () => {
        const resPd = await request(config.API_BASE_URL)
            .delete(`/pds/${testBuildingPd.elementId}`)
            .set('Cookie', `auth_token=${testToken}`);

        expect(resPd.status).toBe(204);
        testBuildingPd.elementId = null;

        for (const file of testBuildingFiles) {
            const resFile = await request(config.API_BASE_URL)
                .delete(`${config.API_PATH_FILES}/${file.elementId}`)
                .set('Cookie', `auth_token=${testToken}`);

            expect(resFile.status).toBe(204);
            file.elementId = null;

            testUtils.deleteTestFile(file.name);
        }
    });

    test('Create a building with its relationships', async () => {
        const res = await request(config.API_BASE_URL)
            .post('/buildings')
            .set('Cookie', `auth_token=${testToken}`)
            .set('Accept', 'application/json')
            .send(testBuilding.toJSON());

        expect(res.status).toBe(201);

        testBuilding.elementId = res.body.id;

        const building = await getBuildingFromResponse(res);
        await validateBuilding(building, testBuilding);
    });

    test('Retrieve all buildings with their relationships', async () => {
        const res = await request(config.API_BASE_URL)
            .get(`/buildings/`)
            .set('Cookie', `auth_token=${testToken}`)
            .set('Accept', 'application/json');

        expect(res.status).toBe(200);

        const buildings = await getBuildingsFromResponse(res);
        await validateBuildings(buildings, [testBuilding]);
    });

    test('Retrieve a specific building with its relationships', async () => {
        const res = await request(config.API_BASE_URL)
            .get(`/buildings/${testBuilding.elementId}`)
            .set('Cookie', `auth_token=${testToken}`)
            .set('Accept', 'application/json');

        expect(res.status).toBe(200);

        const building = await getBuildingFromResponse(res);
        await validateBuilding(building, testBuilding);
    });

    test('Update a building and its relationships', async () => {
        await deleteProblemDescription(testBuildingPd);
        testBuildingPd = testsExamples.getProblemDescription();
        await createProblemDescription(testBuildingPd);

        testBuilding.problemDescription = testBuildingPd;

        for (const file of testBuildingFiles) {
            await deleteFile(file);
            testUtils.deleteTestFile(file.name);
        }
        testBuildingFiles = [testsExamples.getFileBuildingModel()];
        for (const file of testBuildingFiles) await createFile(file);

        testBuilding.files = testBuildingFiles;

        const res = await request(config.API_BASE_URL)
            .put(`/buildings/${testBuilding.elementId}`)
            .set('Cookie', `auth_token=${testToken}`)
            .set('Accept', 'application/json')
            .send(testBuilding.toJSON());

        expect(res.status).toBe(200);

        const building = await getBuildingFromResponse(res);
        await validateBuilding(building, testBuilding);
    });

    test('Delete a building', async () => {
        const res = await request(config.API_BASE_URL)
            .delete(`/buildings/${testBuilding.elementId}`)
            .set('Cookie', `auth_token=${testToken}`);

        expect(res.status).toBe(204);

        if (res.status === 204) {
            testBuilding.elementId = null;
        }
    });
});
