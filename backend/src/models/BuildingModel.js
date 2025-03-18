const Node = require('./neo4j/NodeModel');
const ProblemDescription = require('./ProblemDescriptionModel');
const File = require('./FileModel');
const FileUtils = require('../utils/FileUtils');

class Building extends Node {
    static node = new Node(null, ["buildings"], {});

    static relationships = {
        problemDescriptions: "pdOf",
        files: "fileOf"
    }

    static async initialize() {
        const records = await Node.getByAttributes(Building.node.labels);

        if (!records.length) { await Building.node.create(); return; }

        if (records.length && records.length !== 1) {
            throw new Error("Not exactly one record");
        }

        Building.node.elementId = records[0].elementId;
    }

    get name() { return this.properties.name; }
    set name(value) { this.properties.name = value; }

    get location() { return this.properties.location; }
    set location(value) { this.properties.location = value; }

    get problemDescription() { return this._problemDescription; }

    set problemDescription(value) {
        if (value === null) { this._problemDescription = null; return; }

        if (!(value instanceof ProblemDescription)) {
            throw new Error("Invalid problem description.");
        }

        this._problemDescription = value;
    }

    get files() { return this._files; }

    set files(value) {
        if (Array.isArray(value) && value.length === 0) { this._files = []; return; }

        if (value !== null && !Array.isArray(value) || value.some(f => !(f instanceof File))) {
            throw new Error("Invalid files.");
        }

        this._files = value;
    }

    constructor(elementId = null, name, location = null, pd = null, files = []) {
        super(elementId, ["building"], { name, location });

        this.problemDescription = pd;
        this.files = files
    }

    toJSON() {
        return {
            id: this.elementId,
            name: this.name,
            location: this.location,
            problemDescription: this.problemDescription?.elementId || null,
            files: this.files.map(f => f.elementId).sort(),
        };
    }

    static async instantiate(elementId, labels, properties) {
        const building = new Building(null, null);

        building.elementId = elementId;
        building.labels = labels;
        building.properties = properties;

        building.problemDescription = await building
            ._getCurrentProblemDescription();

        building.files = await building._getCurrentFiles();

        return building;
    }

    static async getByElementId(elementId) {
        const node = await super.getByElementId(elementId);

        return await Building.instantiate(
            node.elementId,
            node.labels,
            node.properties,
        );
    }

    static async getByAttributes(labels, properties) {
        const nodes = await super.getByAttributes(labels, properties);

        return await Promise.all(nodes.map(node =>
            Building.instantiate(
                node.elementId,
                node.labels,
                node.properties,
            )
        ));
    }

    async create() {
        await super.create();
        await Building.node.relate(this, "BUILDING");

        await this._setProblemDescription();
        await this._setFiles();
    }

    async update() {
        await super.update();

        await this._setProblemDescription();
        await this._setFiles();
    }

    async _getCurrentProblemDescription() {
        const edges = (await this.getEdgesOutgoing()).filter(
            edge => edge.type === Building.relationships.problemDescriptions);

        if (edges.length === 0) return null;

        if (edges.length !== 1)
            throw new Error("more than one problem description");

        return await ProblemDescription.getByElementId(edges[0].targetId);
    }

    async _setProblemDescription() {
        const relationship = Building.relationships.problemDescriptions;
        const pdCurrent = await this._getCurrentProblemDescription();

        // Delete relationship to current problem description (if set)
        if (pdCurrent) await this.unrelate(pdCurrent, relationship);

        // Create relationship to new problem description (if set)
        if (this.problemDescription) {
            const pdNew = await ProblemDescription.getByElementId(
                this.problemDescription.elementId);

            await this.relate(pdNew, relationship);
        }
    }

    async _getCurrentFiles() {
        const relationship = Building.relationships.files;

        const edges = (await this.getEdgesOutgoing())
            .filter(edge => edge.type === relationship)

        if (edges.length === 0) return [];

        return await Promise.all(edges.map(
            edge => File.getByElementId(edge.targetId))
        );
    }

    async _setFiles() {
        const relationship = Building.relationships.files;
        const groupedFiles = FileUtils.groupByType(this.files);

        if (groupedFiles[File.types.buildingModel]?.length > 1) {
            throw new Error("A building can have only one building model.");
        }

        if (groupedFiles[File.types.graphDump]?.length > 1) {
            throw new Error("A building can have only one graph dump.");
        }

        const currentFiles = await this._getCurrentFiles();

        // Delete relationships to current files
        for (const file of currentFiles) {
            await this.unrelate(file, relationship);
        }

        const newFiles = await Promise.all(
            this.files.map(file => File.getByElementId(file.elementId))
        );

        // Create relationships to new files
        for (const file of newFiles) {
            await this.relate(file, relationship);
        }
    }
}

module.exports = Building;
