const jwtService = require('../src/services/jwtService');

async function generateTestToken() {
    return await jwtService.sign("test-user");
}

module.exports = {
    generateTestToken,
};
