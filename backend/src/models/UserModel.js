const Node = require("./neo4j/NodeModel");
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

    get email() { return this.properties.email; }
    set email(value) { this.properties.email = value; }

    get expectedChallenge() { return this.properties.expectedChallenge; }
    set expectedChallenge(value) { this.properties.expectedChallenge = value; }

    get registrationInfo() {
        return Serialization.decode(this.properties.registrationInfo);
    }
    set registrationInfo(value) {
        this.properties.registrationInfo = Serialization.encode(value);
    }

    constructor(email) {
        super(null, ["user"], { email });
    }

    toJSON() {
        return {
            id: this.elementId,
            email: this.email,
        };
    }

    static instantiate(elementId, labels, properties) {
        const user = new User(null);

        user.elementId = elementId;
        user.labels = labels;
        user.properties = properties;

        return user;
    }

    static async getByElementId(elementId) {
        const node = await super.getByElementId(elementId);

        return User.instantiate(
            node.elementId,
            node.labels,
            node.properties,
        );
    }

    static async getByAttributes(labels, properties) {
        const nodes = await super.getByAttributes(labels, properties);

        return nodes.map(node => 
            User.instantiate(
                node.elementId,
                node.labels,
                node.properties,
            )
        );
    }

    static async getUser(email) {
        const users = await User.getByAttributes(null, { email });

        if (!users || users.length === 0) {
            throw new Error("User not found");
        }

        if (users.length > 1) {
            throw new Error("Multiple users found with the same email");
        }

        return users[0];
    }

    async create() {
        await super.create();
        User.node.relate(this, "USER");
        await User.node.update();
    }

    getUserIdentifier() {
        return this.email;
    }

    clearExpectedChallenge() {
        delete this.properties.expectedChallenge;
    }
}

module.exports = User;
