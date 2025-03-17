const fs = require('fs');

const multer = require('multer');
const { v4: uuidv4 } = require('uuid');

const config = require('../config/storage');

// Set up file storage
if (!fs.existsSync(config.directory)) {
    fs.mkdirSync(config.directory, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, config.directory)
    },
    filename: (req, file, cb) => {
        const uniqueName = uuidv4();
        cb(null, uniqueName);
    }
});

module.exports = multer({ storage });
