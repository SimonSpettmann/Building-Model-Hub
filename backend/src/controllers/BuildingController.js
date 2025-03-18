const Building = require("../models/BuildingModel");
const File = require("../models/FileModel");
const ProblemDescription = require("../models/ProblemDescriptionModel");

async function getBuildingFromRequest(req) {
    const buildingId = req.params?.id;

    if (!buildingId) {
        throw new Error("Building id missing");
    }

    const building = await Building.getByElementId(buildingId);

    if (!building) {
        throw new Error("Building not found");
    }

    return building;
}

async function newBuildingFromRequest(req) {
    const problemDescription = req.body?.problemDescription
        ? await ProblemDescription.getByElementId(req.body.problemDescription)
        : null;

    const files = await Promise.all(req.body.files.map(
        file => File.getByElementId(file)
    ));

    return new Building(
        req.params?.id || null,
        req.body.name,
        req.body.location,
        problemDescription,
        files
    );
}

function merge(current, updated) {
    if (!updated) {
        throw new Error("Updated building data is invalid or missing.");
    }

    const before = JSON.stringify(current);

    current.name = updated.name ?? current.name;
    current.location = updated.location ?? current.location;
    current.problemDescription = updated.problemDescription ?? current.problemDescription;
    current.files = updated.files ?? current.files;

    const after = JSON.stringify(current);

    if (before === after) {
        throw new Error("No changes applied. Update request contains no new data.");
    }
}

exports.create = async (req, res) => {
    try {
        let building;
        try {
            building = await newBuildingFromRequest(req);
        } catch (error) {
            return res.status(400).json({ error: "Building data invalid or missing" });
        }

        await building.create();
        return res.status(201).json(building);
    } catch (error) {
        console.error("Error creating building:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
};

exports.getAll = async (req, res) => {
    try {
        const buildings = await Building.getByAttributes(["building"], {});
        return res.json(buildings.map(b => b.toJSON()));
    } catch (error) {
        console.error("Error fetching buildings:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
};

exports.getById = async (req, res) => {
    try {
        let building;
        try {
            building = await getBuildingFromRequest(req);
        } catch (error) {
            if (error.message === "Building id missing") {
                return res.status(400).json({ error: error.message });
            }
            return res.status(404).json({ error: "Building not found" });
        }

        return res.json(building);
    } catch (error) {
        console.error("Error fetching building:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
};

exports.update = async (req, res) => {
    try {
        let building = await getBuildingFromRequest(req);
        let updatedBuilding;

        try {
            updatedBuilding = await newBuildingFromRequest(req);
        } catch (error) {
            return res.status(400).json({ error: "Building data invalid or missing" });
        }

        try {
            merge(building, updatedBuilding);
        } catch (error) {
            return res.status(422).json({ error: error.message });
        }

        await building.update();

        return res.json(building);
    } catch (error) {
        console.error("Error updating building:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
};

exports.delete = async (req, res) => {
    try {
        let building;
        try {
            building = await getBuildingFromRequest(req);
        } catch (error) {
            return res.status(404).json({ error: "Building not found" });
        }

        await building.delete();
        return res.status(204).send();
    } catch (error) {
        console.error("Error deleting building:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
};
