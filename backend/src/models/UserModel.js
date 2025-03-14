var emailValidator = require("email-validator");

const Node = require("./neo4j/NodeModel");
const Edge = require("./neo4j/EdgeModel");
const Serialization = require("../utils/neo4j/Serialization");

class User extends Node {
    static node = new Node(null, ["users"], {});

    static async initialize() {
        const records = await Node.getByAttributes(User.node.labels);

        if (!records.length) { await User.node.create(); return; }

        if (records.length && records.length !== 1)
            throw new Error("Not exactly one record");

        User.node.elementId = records[0].elementId;
    }

    static isValidEmail(email) {
        return emailValidator.validate(email);
    }

    constructor(email) {
        super(null, ["user"], { email });
    }

    async create() {
        await super.create();
        User.node.relate(this, "USER");
        await User.node.update();
    }

    static async getUser(email) {
        const users = await User.getByAttributes(null, { email });

        if (!users || users.length === 0) {
            throw new Error("User not found");
        }

        if (users.length > 1) {
            throw new Error("Multiple users found with the same email");
        }

        const user = new User(null);
        user.elementId = users[0].elementId;
        user.labels = users[0].labels;
        user.properties = users[0].properties;

        return user;
    }

    getEmail() {
        return this.properties.email;
    }

    getUserIdentifier() {
        return this.getEmail();
    }

    setExpectedChallenge(challengeBase64) {
        this.properties.expectedChallenge = challengeBase64;
    }

    clearExpectedChallenge() {
        delete this.properties.expectedChallenge;
    }

    getExpectedChallenge() {
        return this.properties.expectedChallenge;
    }

    setRegistrationInfo(registrationInfo) {
        this.properties.registrationInfo = Serialization.encode(registrationInfo);
    }

    getRegistrationInfo() {
        return Serialization.decode(this.properties.registrationInfo);
    }
}

module.exports = User;
