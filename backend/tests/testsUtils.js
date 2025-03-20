const fs = require('fs');
const path = require('path');

const jwtService = require('../src/services/jwtService');

exports.generateTestToken = async () => {
    return await jwtService.sign("test-user");
}

exports.createTestFile = (filename, content) => {
    const filePath = path.join(__dirname, filename);
    fs.writeFileSync(filePath, content);
    return filePath;
}

exports.deleteTestFile = (filePath) => {
    if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
    }
}
