const fs = require('fs');
const path = require('path');

const jwtService = require('../src/services/jwtService');

async function generateTestToken() {
    return await jwtService.sign("test-user");
}

function createTestFile(filename, content) {
    const filePath = path.join(__dirname, filename);
    fs.writeFileSync(filePath, content);
    return filePath;
}

function deleteTestFile(filePath) {
    if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
    }
}

module.exports = {
    generateTestToken,
    createTestFile,
    deleteTestFile
};
