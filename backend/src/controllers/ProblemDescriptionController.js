const ProblemDescription = require("../models/ProblemDescriptionModel");

exports.create = async (req, res) => {
    try {
        let problemDescription;

        try {
            problemDescription = new ProblemDescription(null, req.body.data);
        } catch (error) {
            return res.status(400).json({ error: "Problem description invalid or missing" });
        }

        await problemDescription.create();

        return res.status(201).json(problemDescription);
    } catch (error) {
        console.error("Error creating problem description:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}

exports.getAll = async (req, res) => {
    try {
        const problemDescriptions = await ProblemDescription.getByAttributes(["pd"], {});

        return res.json(problemDescriptions);
    } catch (error) {
        console.error("Error fetching problem descriptions:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}

exports.getById = async (req, res) => {
    try {
        const { id } = req.params;

        const problemDescription = await ProblemDescription.getByElementId(id);

        if (!problemDescription) {
            return res.status(404).json({ error: "Problem description not found" });
        }

        return res.json(problemDescription);
    } catch (error) {
        console.error("Error fetching problem description:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}

exports.update = async (req, res) => {
    try {
        const { id } = req.params;

        let problemDescription = await ProblemDescription.getByElementId(id);

        if (!problemDescription) {
            return res.status(404).json({ error: "Problem description not found" });
        }

        let problemDescriptionNew;

        try {
            problemDescriptionNew = new ProblemDescription(req.body.id, req.body.data);
        } catch (error) {
            return res.status(400).json({ error: "Problem description invalid or missing" });
        }

        problemDescription = problemDescriptionNew;
        await problemDescription.update();

        return res.json(problemDescription);
    } catch (error) {
        console.error("Error updating problem description:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}

exports.delete = async (req, res) => {
    try {
        const { id } = req.params;

        const problemDescription = await ProblemDescription.getByElementId(id);

        if (!problemDescription) {
            return res.status(404).json({ error: "Problem description not found" });
        }

        await problemDescription.delete();
        return res.status(204).send();
    } catch (error) {
        console.error("Error deleting problem description:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}
