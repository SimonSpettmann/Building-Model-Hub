const fs = require('fs');
const path = require('path');

const jwtService = require('../src/services/jwtService');

const fileUtils = require('../src/utils/FileUtils');

exports.generateTestToken = async () => {
    return await jwtService.sign("test-user");
}

exports.createTestFile = (fileName, fileContent) => {
    const filePath = path.join(__dirname, fileName);
    fs.writeFileSync(filePath, fileContent);

    const fileStats = fs.statSync(filePath);
    const fileSize = fileStats.size;

    const fileBuffer = fs.readFileSync(filePath);
    const fileSha256 = fileUtils.computeHash(fileBuffer);

    return { fileSize , fileSha256 };
}

exports.getTestFile = (fileName) => {
    return path.join(__dirname, fileName);
}

exports.deleteTestFile = (fileName) => {
    const filePath = path.join(__dirname, fileName);
    if (!fs.existsSync(filePath)) return;
    fs.unlinkSync(filePath);
}
