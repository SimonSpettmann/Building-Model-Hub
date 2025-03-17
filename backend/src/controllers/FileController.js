const fs = require('fs');
const path = require('path');

const config = require('../config/storage');
const File = require('../models/FileModel');
const fileUtils = require('../utils/FileUtils');

const allowedTypes = ["3dModel", "Floorplan", "graphDump"];

module.exports.upload = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json(
              { error: "Invalid request: No file uploaded or incorrect form-data format" }
            );
        }

        const name = req.file.originalname;
        const size = req.file.size;
        const type = req.body.type;

        if (!type || !allowedTypes.includes(type)) {
            return res.status(400).json(
                { error: `Invalid type. Allowed types: ${allowedTypes}` }
            );
        }

        const fileBuffer = fs.readFileSync(req.file.path);
        const sha256 = fileUtils.computeHash(fileBuffer);

        const filePathCurrent = req.file.path;
        const filePathNew = path.join(config.directory, sha256);

        if (fs.existsSync(filePathNew)) {
            fs.unlinkSync(filePathCurrent);
        } else {
            try {
                fs.renameSync(filePathCurrent, filePathNew);
            } catch (err) {
                fs.unlinkSync(filePathCurrent);
            }
        }

        const file = new File(null, name, type, size, sha256);
        await file.create();

        return res.status(201).json(file);
    } catch (error) {
        return res.status(500).json({ error: "Internal server error" });
    }
};

module.exports.getMetadata = async (req, res) => {
    try {
        const { id } = req.params;

        const file = await File.getByElementId(id);

        if (!file) {
            return res.status(404).json({ error: "File not found" });
        }

        return res.status(200).json(file);
    } catch (error) {
        return res.status(500).json({ error: "Internal server error" });
    }
};

module.exports.download = async (req, res) => {
    try {
        const { id } = req.params;

        const file = await File.getByElementId(id);

        if (!file) {
            return res.status(404).json({ error: "File not found" });
        }

        const filePath = path.join(config.directory, file.sha256);

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ error: "File missing on server" });
        }

        res.download(filePath, file.name);
    } catch (error) {
        return res.status(500).json({ error: "Internal server error" });
    }
};

module.exports.delete = async (req, res) => {
    try {
        const { id } = req.params;

        const file = await File.getByElementId(id);

        if (!file) {
            return res.status(404).json({ error: "File not found" });
        }

        const filePath = path.join(config.directory, file.sha256);

        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        await file.delete();

        return res.status(204).send();
    } catch (error) {
        return res.status(500).json({ error: "Internal server error" });
    }
};
